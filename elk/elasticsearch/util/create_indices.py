##################################################################################
#
# Utility script for creating elasticsearch indices 
#
##################################################################################


import os
import pprint
import sys
import traceback
import json
import requests
from requests.auth import HTTPBasicAuth
#mappingDir = '/home/dbryant/elasticsearch-6.0.1/mapping_backup/'
#mappingDir = '/home/dbryant/elasticsearch-6.0.1/mapping_backup/'

mappingDir = '/usr/share/elasticsearch/util/mapping_backup/'
pp = pprint.PrettyPrinter(indent=2)
#usernameKey = 'ELASTIC_USERNAME'
usernameKey = "SUPER_USER"
passwordKey = 'ELASTIC_PASSWORD'
esHostKey = "ELASTICSEARCH_HOST"
esPortKey = "ELASTICSEARCH_PORT"

headers = {
	'Accept' : 'application/json',
	'Content-Type' : 'application/json'
}

def getUrl(uri, options):
	return "http://{}:{}{}?pretty&{}".format("0.0.0.0", os.getenv(esPortKey), uri, options)

# Wait for cluster health to reach nominal before creating indices
requestUrl = getUrl("/_cluster/health", "wait_for_status=yellow&timeout=50s")
print("request url: ", requestUrl)
requests.get(requestUrl, auth=HTTPBasicAuth('admin', os.getenv(passwordKey)))
print("Cluster health yellow")

for filename in os.listdir(mappingDir):
	if filename.endswith('.json'):
            index = os.path.splitext(filename)[0]
            indexUri = "/{}".format(index) 
            indexNotFound = requests.get(getUrl(indexUri,""), auth=HTTPBasicAuth('admin', os.getenv(passwordKey))).status_code == 401 
            # Create new index if none exists
            if indexNotFound:
                pp.pprint('============== Creating new index: {} =============='.format(index))
                result = requests.put(getUrl(indexUri, ""), data=open(mappingDir + filename, 'rb'), headers=headers, auth=HTTPBasicAuth('admin', os.getenv(passwordKey)))
                #pp.pprint('==============' + filename + '==============')
                pp.pprint(result.status_code)
                pp.pprint(result.json())
            else:
                pp.pprint('============== {} index already exists =============='.format(index))
