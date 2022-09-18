var jwt = require('jsonwebtoken');
const crypto = require('crypto');
const safeCompare = require('safe-compare');
const { verifyRequest } = require('@shopify/koa-shopify-auth');
//const { Routes } = require('@shopify/koa-shopify-auth');

const dotenv = require('dotenv');
dotenv.config();
const { JWT_SECRET } = process.env;
const { SHOPIFY_API_SECRET_KEY } = process.env;


//interface Routes {
//  authRoute: string;
//  fallbackRoute: string;
//}
//
//type Options = Partial<Routes>;


/**
*	Performs the following checks per https://help.shopify.com/en/api/getting-started/authentication/oauth#verification
*	1.	TODO: nonce is the same one this app provides to shopify during install redirect to permissions prompt	
*	2.  compares the sent hmac with the generated hmac from the request body to verify merchant identity
*	3.  TODO: hostname parameter is a valid hostname, ends with myshopify.com, and does not contain characters other than letters (a-z), numbers (0-9), dots, and hyphens.
*/
async function verifyHMAC(ctx) {
	//console.log(`Request received:  ${ctx.router.url(ctx._matchedRoutName)}`);
	console.log('#verifyHMAC SHOPIFY_API_SECRET_KEY = ',SHOPIFY_API_SECRET_KEY)
	const hmacHeader = ctx.get('X-Shopify-Hmac-Sha256');
	const body = ctx.request.rawBody;

	const generatedHash = crypto
		.createHmac('sha256', SHOPIFY_API_SECRET_KEY)
		.update(body, 'utf8', 'hex')
		.digest('base64');

	console.log('hmacHeader = ', hmacHeader);
	console.log('generatedHash = ', generatedHash);

	if(safeCompare(generatedHash, hmacHeader)){
		console.log('Success, request came from Shopify');
		ctx.res.statusCode = 200;
	}

	else {
		ctx.res.statusCode = 403;
		throw 'Request received from unknown platform';
	}

	return;
}


async function verifyAccessTokenFromJWT(jwt){
	console.log('#verifyAccessTokenFromJWT: jwt', jwt);

	if(jwt){
		const response = await fetch(
			`https://${jwt.payload.shop}/admin/metafields.json`,
			{
				method: Method.Post,
				headers:{
					[Header.ContentType]: 'application/json',
					'X-Shopify-Access-Token': jwt,
				}
			}
			//await next();
			//return;
		);
	
		if(response.status === StatusCode.Unauthorized){
			redirectToAuth(routes, ctx);
		}

		return;
	}
}


async function createSignedJWT(shop, accessToken, onCreated){

	await jwt.sign({shop:shop, accessToken: accessToken}, JWT_SECRET, {algorithm: 'HS256', expiresIn: '24h'}, function(err, jwt){
		if(err){
			console.log('#createSignedJWT: error = ', err);
		}
		else{
			onCreated(jwt);
		}
	});
}


function redirectToAuth(routes, ctx){
	const {
		fallbackRoute, 
		authRoute,
	} = routes;

	const{
		query:{ shop }
	} = ctx;

	const routeForRedirect = shop == null ? fallbackRoute : `${authRoute}?shop=${shop}`;
	ctx.redirect(routeForRedirect);
}


//function verifySameShop(routes: Routes){
//	return async function verifySameShopMiddleware(ctx, next){
//		const {query} = ctx,
//		const 
//	}
//}


function verifyJWT(givenOptions = {}){
	
	//const routes: Routes = {
	//	authRoute: '/auth',
	//	fallbackRoute: '/auth',
	//	...givenOptions,
	//};

	return async function verifyJWTMiddleware(ctx, next){

		const routes = {
			authRoute: '/auth',
			fallbackRoute: '/auth',
			...givenOptions,
		};

		// Verify request is comming from shopify platform
		/*try{
			await verifyHMAC(ctx);
		}
		catch(err){
			// invalid request source
			console.log('#verifyJWTMiddleware: error = ', err);
			return;
		}*/

		// Verify if different shops

		var encodedJWT = ctx.cookies.get('Authorization');

		if(!encodedJWT){
			console.log('encodedJWT is undefined or null');
			redirectToAuth(routes, ctx);
		}
		else{
			// Verify jwt token/
			await jwt.verify(encodedJWT, JWT_SECRET, function(err, decodedJWT){
				if(err){
					console.log(err.message);
	
					switch(err.name){
						case 'TokenExpiredError':
							// Renew current token (TODO:  this feels bad mmmk)
							ctx.cookies.set('Authorization', createSignedJWT(decodedJWT.shop, decodedJWT.accessToken));
							break;
	
						case 'JsonWebTokenError':
	
						case 'NotBeforeError':
	
						default:
							redirectToAuth(routes, ctx);
							break;
					}
				}	
				else{
					console.log('JWT successfully verified');
					// Verify request 
				}
			});
		}

		await next();
		return;
	}
}


module.exports = {
	verifyHMAC,
	verifyJWT,
	createSignedJWT,
}; 