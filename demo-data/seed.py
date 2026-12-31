"""Fills an empty installation with demo users, outfits and a small retailer catalogue.

Users, photos, outfits and likes go through the backend's own API. Only the retailer catalogue is
written straight to the database, because it used to come from the Shopify integration.
Safe to run again: whatever exists already is skipped.
"""

import base64
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

import pymysql

import artwork

API = os.environ["API_URL"]
IMAGES = Path("/usr/images")
FULL_CROP = json.dumps({"unit": "%", "width": 100, "height": 100, "x": 0, "y": 0, "aspect": 0.75, "rotation": 0})
TYPES = {"jacket": 1, "pants": 2, "shorts": 3, "shirt": 4, "T-shirt": 5, "skirt": 6, "dress": 7}
PINS = {"jacket": (0.42, 0.40), "pants": (0.45, 0.70), "shorts": (0.44, 0.62), "shirt": (0.55, 0.42),
        "T-shirt": (0.51, 0.45), "skirt": (0.52, 0.66), "dress": (0.50, 0.62)}
NAMESPACE = uuid.UUID("5f1d7c2e-0f5c-4b7e-9a51-3f2f6f0a7c11")

FIELDS = ["height", "neck", "fullShoulder", "halfShoulder", "chest", "waist", "hip", "sleeve", "frontLength",
          "backLength", "pantOutseam", "pantInseam", "thigh", "calf"]

USERS = [
    {
        "username": "maya", "country": "Portugal", "womens": True,
        "look": {"skin": "#e0ac86", "hair": "#3b2a21", "long_hair": True, "shoes": "#3a3f45"},
        "metrics": [168, 33, 39, 19, 89, 70, 96, 59, 43, 41, 102, 78, 55, 36],
        "outfits": [
            ("#dfe5e1", [("T-shirt", "#f2efe8", "Alder", "S", "Everyday tee"),
                         ("skirt", "#b5835a", "Studio Vale", "S", None),
                         ("jacket", "#304244", "Northline", "S", None)]),
            ("#e5dfe9", [("dress", "#a34e4e", "Studio Vale", "S", None)]),
        ],
    },
    {
        "username": "theo", "country": "Ghana", "womens": False,
        "look": {"skin": "#8d5a3c", "hair": "#1f1a18", "long_hair": False, "shoes": "#c9b79c"},
        "metrics": [183, 39, 47, 23, 101, 84, 99, 65, 47, 46, 108, 84, 58, 39],
        "outfits": [
            ("#ecdcd0", [("pants", "#49596b", "Harbor and Pine", "M", None),
                         ("shirt", "#c4d4dc", "Northline", "M", None)]),
            ("#dde6ec", [("shorts", "#c9ad7f", "Fieldhouse", "M", "Canvas shorts"),
                         ("T-shirt", "#4d7a6b", "Harbor and Pine", "M", None)]),
        ],
    },
    {
        "username": "lena", "country": "Germany", "womens": True,
        "look": {"skin": "#f0c9a8", "hair": "#b5713a", "long_hair": True, "shoes": "#7a4a35"},
        "metrics": [174, 34, 41, 20, 94, 75, 101, 61, 45, 43, 106, 81, 57, 37],
        "outfits": [
            ("#e9e4d3", [("pants", "#6b6a4f", "Alder", "M", "Relaxed trousers"),
                         ("shirt", "#e8c9b4", "Fieldhouse", "M", "Linen shirt")]),
        ],
    },
    {
        "username": "demo", "country": "United States", "womens": False,
        "look": {"skin": "#d9a27a", "hair": "#2c2320", "long_hair": False, "shoes": "#2f3640"},
        "metrics": [178, 38, 45, 22, 98, 82, 97, 63, 46, 45, 105, 81, 57, 38],
        "outfits": [
            ("#d9e2e4", [("pants", "#3b3f4a", "Harbor and Pine", "M", None),
                         ("T-shirt", "#d8a657", "Alder", "M", "Pocket tee"),
                         ("jacket", "#5a4a3f", "Fieldhouse", "M", "Work jacket")]),
        ],
    },
]

# vendor, apparel type, colour name, colour, product name, {measurement: smallest value in size S}
CATALOGUE = [
    ("Northline", "jacket", "Spruce", "#304244", "Tailored Jacket", {"chest": 88, "waist": 72, "full shoulder": 40, "sleeve": 59}),
    ("Northline", "shirt", "Mist", "#c4d4dc", "Oxford Shirt", {"chest": 88, "waist": 74, "neck": 35, "sleeve": 59}),
    ("Harbor and Pine", "pants", "Slate", "#49596b", "Straight Chino", {"waist": 72, "hip": 90, "thigh": 52, "pant inseam": 78}),
    ("Harbor and Pine", "T-shirt", "Fern", "#4d7a6b", "Heavyweight Tee", {"chest": 88, "waist": 74, "front length": 42}),
    ("Studio Vale", "dress", "Brick", "#a34e4e", "Wrap Dress", {"chest": 84, "waist": 66, "hip": 92}),
    ("Studio Vale", "skirt", "Camel", "#b5835a", "Pleated Skirt", {"waist": 66, "hip": 92}),
]
SIZES = [("S", 2), ("M", 3), ("L", 4), ("XL", 5)]
GRADE = 8


def request(method, path, token=None, data=None, form=None):
    headers = {}
    if token:
        headers["Authorization"] = "Bearer " + token
    if form is not None:
        boundary = uuid.uuid4().hex
        parts = ['--%s\r\nContent-Disposition: form-data; name="%s"\r\n\r\n%s\r\n' % (boundary, k, v) for k, v in form.items()]
        body = ("".join(parts) + "--%s--\r\n" % boundary).encode()
        headers["Content-Type"] = "multipart/form-data; boundary=" + boundary
    else:
        body = None if data is None else json.dumps(data).encode()
        headers["Content-Type"] = "application/json"
    with urllib.request.urlopen(urllib.request.Request(API + path, body, headers, method=method), timeout=60) as response:
        text = response.read().decode()
        return response, json.loads(text) if text else None


def login(username, password):
    try:
        response, _ = request("POST", "/account/user/login", data={"username": username, "password": password})
        return response.headers["Authorization"]
    except urllib.error.HTTPError as error:
        if error.code != 401:
            raise
        return None


def register(db, username, password):
    request("POST", "/account/user/register",
            data={"username": username, "password": password, "email": username + "@fitscene.local"})
    with db.cursor() as cursor:
        cursor.execute("SELECT t.token FROM user_verification_token t JOIN user u ON u.id = t.user_id WHERE u.username = %s", username)
        token = cursor.fetchone()[0]
    # Same link as in the verification email. It redirects to the web app, which is of no interest here.
    opener = urllib.request.build_opener(NoRedirect)
    try:
        opener.open(API + "/account/user/confirm?token=" + token, timeout=60)
    except urllib.error.HTTPError as error:
        if error.code != 308:
            raise


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def upload(token, path, jpeg):
    image = "data:image/jpeg;base64," + base64.b64encode(jpeg).decode()
    return request("POST", path, token, form={"imageFile": image, "crop": FULL_CROP})[1]


def fill_profile(token, user):
    values = dict(zip(FIELDS, user["metrics"]))
    tolerances = {"height": values["height"]}
    for field in FIELDS[1:]:
        name = field[0].upper() + field[1:]
        tolerances["min" + name] = values[field] - 4
        tolerances["max" + name] = values[field] + 4
    profile = request("GET", "/consumer/profile", token)[1]
    # Sending the picture along would make the backend crop it again.
    del profile["pictureDto"]
    profile.update(country=user["country"], dateOfBirth="1994-05-17")
    profile["userMetricsDto"].update(values, bodyShape="female" if user["womens"] else "male",
                                     womens=user["womens"], mens=not user["womens"])
    profile["toleranceDto"].update(tolerances)
    request("PUT", "/consumer/profile", token, profile)


def item_id(vendor, kind):
    return uuid.uuid5(NAMESPACE, "item/%s/%s" % (vendor, kind))


def seed_catalogue(db):
    folder = IMAGES / "products"
    folder.mkdir(parents=True, exist_ok=True)
    with db.cursor() as cursor:
        for vendor, kind, color_name, color, name, start in CATALOGUE:
            slug = name.lower().replace(" ", "_")
            (folder / (slug + ".jpg")).write_bytes(artwork.product_picture("#efece6", kind, color))
            chart_id = uuid.uuid5(NAMESPACE, "chart/%s/%s" % (vendor, kind))
            cursor.execute("INSERT IGNORE INTO size_chart (id, name) VALUES (%s, %s)", (chart_id.bytes, name))
            group_ids = {}
            for step, (label, label_id) in enumerate(SIZES):
                group_ids[label] = uuid.uuid5(NAMESPACE, "group/%s/%s/%s" % (vendor, kind, label))
                metric = {m: {"min": low + step * GRADE, "max": low + (step + 1) * GRADE} for m, low in start.items()}
                cursor.execute("INSERT IGNORE INTO size_group (id, created_on, metric, size_label, size_label_id) VALUES (%s, NOW(6), %s, %s, %s)",
                               (group_ids[label].bytes, json.dumps(metric), label, label_id))
                cursor.execute("INSERT IGNORE INTO size_chart_size_group (size_chart_id, size_group_id, created_on) VALUES (%s, %s, NOW(6))",
                               (chart_id.bytes, group_ids[label].bytes))
            product = {
                "handle": name, "vendor": vendor, "description": "%s in %s" % (name, color_name.lower()),
                "featuredImage": {"originalSrc": "/images/products/%s.jpg" % slug},
                "variants": {"edges": [{"node": {"displayName": "%s - Regular / %s / %s" % (name, label, color_name)}} for label, _ in SIZES]},
            }
            cursor.execute(
                "INSERT IGNORE INTO item (id, apparel_type, created_on, platform, product, size_chart_id, size_group_id) VALUES (%s, %s, NOW(6), 'demo', %s, %s, %s)",
                (item_id(vendor, kind).bytes, TYPES[kind], json.dumps(product), chart_id.bytes, group_ids["M"].bytes))


def post_outfit(db, token, user, background, clothes):
    drawn = [(kind, color) for kind, color, *_ in clothes]
    picture = upload(token, "/consumer/uploadPhoto", artwork.outfit_picture(background, user["look"], drawn))
    # The backend returns the crop as an object but expects it back as a string.
    picture["crop"] = json.dumps(picture["crop"])
    custom = [{
        "positionx": PINS[kind][0], "positiony": PINS[kind][1], "apparelType": TYPES[kind], "platform": "wearsit",
        "product": json.dumps({"handle": handle, "udr": brand, "uds": size, "onlineStoreUrl": ""}),
    } for kind, _, brand, size, handle in clothes if handle]
    outfit = request("POST", "/consumer/outfit", token, {
        "likes": 0, "comments": "", "coverPictureId": picture["id"], "coverpicuri": picture["mediumuri"],
        "contents": [{"coverpicuri": picture["mediumuri"], "picture": picture, "items": custom}],
    })[1]
    with db.cursor() as cursor:
        for kind, _, brand, _, handle in clothes:
            if not handle:
                cursor.execute("INSERT INTO item_content (created_on, positionx, positiony, content_id, item_id) VALUES (NOW(6), %s, %s, %s, %s)",
                               (*PINS[kind], uuid.UUID(outfit["contents"][0]["id"]).bytes, item_id(brand, kind).bytes))
    return outfit["id"]


def outfit_count(db, username):
    with db.cursor() as cursor:
        cursor.execute("SELECT COUNT(*) FROM outfit WHERE username = %s", username)
        return cursor.fetchone()[0]


def has_measurements(db, username):
    with db.cursor() as cursor:
        cursor.execute("SELECT COUNT(*) FROM user_metrics m JOIN profile p ON p.id = m.profile_id WHERE p.username = %s AND m.height > 0", username)
        return cursor.fetchone()[0] > 0


def wait_for_api():
    for _ in range(90):
        try:
            request("GET", "/consumer/profile")
        except urllib.error.HTTPError as error:
            if error.code == 401:
                return
        except OSError:
            pass
        time.sleep(2)
    sys.exit("The backend did not come up")


def main():
    wait_for_api()
    password = os.environ["DEMO_PASSWORD"]
    db = pymysql.connect(host="db", user=os.environ["MYSQL_USER"], password=os.environ["MYSQL_PASSWORD"],
                         database=os.environ["MYSQL_DB"], charset="utf8mb4", autocommit=True)
    seed_catalogue(db)

    tokens, new_outfits = {}, []
    for user in USERS:
        name = user["username"]
        token = login(name, password)
        if token is None:
            register(db, name, password)
            token = login(name, password)
            if token is None:
                sys.exit("Could not log in as '%s'. Was its password changed?" % name)
        if not has_measurements(db, name):
            background, clothes = user["outfits"][0]
            upload(token, "/consumer/updateProfilePhoto",
                   artwork.portrait_picture(background, user["look"], [(kind, color) for kind, color, *_ in clothes]))
            fill_profile(token, user)
        tokens[name] = token
        if outfit_count(db, name) == 0:
            new_outfits += [(name, post_outfit(db, token, user, *outfit)) for outfit in user["outfits"]]

    for index, (owner, outfit) in enumerate(new_outfits):
        for position, (name, token) in enumerate(tokens.items()):
            if name != owner and (index + position) % 3:
                request("POST", "/consumer/like/" + outfit, token)

    print("Demo data ready: %d users, %d new outfits" % (len(USERS), len(new_outfits)))


main()
