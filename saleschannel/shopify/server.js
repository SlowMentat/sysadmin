const dotenv = require('dotenv');
const Koa = require('koa');

const next = require('next');

const { default: createShopifyAuth } = require('@shopify/koa-shopify-auth');
const { verifyRequest } = require('@shopify/koa-shopify-auth');
//const { default: shopifyAuth } = require('@cala/koa-shopify-auth');
//const { verifyRequest } = require('@cala/koa-shopify-auth');

const { default: graphQLProxy } = require('@shopify/koa-shopify-graphql-proxy');
const {
	receiveWebhook, 
	//registerWebhook
} = require('@shopify/koa-shopify-webhooks');
const {compose} = require('koa-compose');
const {registerWebhook, initializeWebhookRoutes} = require('./server/webhook-register');
const session = require('koa-session');
//const session = require('koa-generic-sesison')

require('isomorphic-fetch');
//const { fetch: nodeFetch } = require('node-fetch');
const fetch = import('node-fetch');

const Router = require('koa-router');
//const Router = require('@koa/router');
const {processPayment, onAddProductListings, onAddCollectionListings} = require('./server/router');
const validateWebhook = require('./server/webhooks');
const {MySqlRepositories} = require('./server/repository');
const bodyParser = require('koa-bodyparser');
dotenv.config({path: '/run/secrets/shopify'});
const port = parseInt(process.env.PORT, 10) || 3000;
const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const Cookies = require('cookies');
const {default: Shopify, ApiVersion} = require('@shopify/shopify-api');

const { 
	SHOPIFY_API_SECRET_KEY, 
	JWT_SECRET,
	SHOPIFY_API_KEY, 
	REFRESH_TOKEN, 
	TUNNEL_URL, 
	API_VERSION,
	REDIS_PORT,
	REDIS_HOST,
	REDIS_PASSWORD,
	REDIS_DB_INDEX,
	HOST,
} = process.env;

const fs = require('fs');
const morgan = require('koa-morgan')
const path = require('path');

const {
	validateRequest,
	verifyJWT,
	createSignedJWT,
} = require('./server/statelessSession');

const zlib = require('zlib');

const redisStore = require('koa-redis');
var Redis = require("ioredis");
//import GET_SHOP_DETAILS from '../server/apiQueries.js';
const GET_SHOP_DETAILS = `
	query {
		shop {
			name
			primaryDomain {
				id
			}
			url
			currencyFormats {
				moneyWithCurrencyFormat
			}
			countriesInShippingZones {
				countryCodes
				includeRestOfWorld
			}
			shipsToCountries
			taxShipping
			taxesIncluded
			timezoneOffset
			timezoneAbbreviation
			unitSystem
			billingAddress {
				name
				address1
				address2
				city
				company
				country
				countryCodeV2
				zip
				province
				provinceCode
				phone
			}
			description
			customerAccounts
		}
	}	
`;

// Storing the currently active shops in memory will force them to re-login when your server restarts. You should
// persist this object in your app.
const ACTIVE_SHOPIFY_SHOPS = {};

Shopify.Context.initialize({
	API_KEY: process.env.SHOPIFY_API_KEY,
	API_SECRET_KEY: process.env.SHOPIFY_API_SECRET_KEY,
	SCOPES: process.env.SHOPIFY_API_SCOPES.split(","),
	HOST_NAME: process.env.TUNNEL_URL.replace(/https:\/\//, ""),
	API_VERSION: ApiVersion.October20,
	IS_EMBEDDED_APP: true,
	SESSION_STORAGE: new Shopify.Session.MemorySessionStorage(),
});

// create a write stream (in append mode)
var accessLogStream = fs.createWriteStream(path.join(__dirname, '/logs/access.log'), {flags: 'a'});

//Set node up to not exit on unhandled exceptions
process.on('uncaughtException', function(err){
	console.log('Uncaught exception: ', err.stack)
});


/*async function registerWebhookWrapper(shop, topic, accessToken){

	console.log(`registering to ${topic} webhook`)
	const stringifiedWebhookParams = JSON.stringify({
		webhook: {
			topic: topic,//'products/create',
			address: `${ TUNNEL_URL }/webhooks/${topic}`,
			format: 'json',
		}
	}); 

	const webhookOptions = {
		method: 'POST',
		body: stringifiedWebhookParams,
		credentials: 'include',
		headers: {
			'X-Shopify-Access-Token': accessToken,
			'Content-Type': 'application/json',
		}
	}

	return fetch(`https://${shop}/admin/webhooks.json`, webhookOptions)
		.then((response) => response.json())
		.then((jsonData) => console.log('webhook response', JSON.stringify(jsonData)))
		.catch((error) => console.log('webhook error', error));
}*/

function sessionLoggging(position){
	return async function sessionLogggingMiddleware(ctx, next){
		if(ctx.session && ctx.query){

			console.log('');
			console.log(position);
			console.log('=======================');

			//console.log('ctx.session =', JSON.stringify(ctx.session));
			//console.log('ctx.query = ', JSON.stringify(ctx.query));
			//console.log('session.shop = ', ctx.session.shop);
			//console.log('query.shop = ', ctx.query.shop)
		
			console.log('=======================');
			console.log('');
		}

		else{
			//console.log('session = ', ctx.session);
			//console.log('query = ', ctx.query)
		}
		
		await next();
	}
}

//props = {shop, topic, uri, accessToken}
async function registerWebhookWrapper(props){
	console.log('\nshop = ', props.shop);
	console.log('topic = ', props.topic);
	console.log('uri = ', props.uri);
	console.log('accessToken = ', props.accessToken, '\n');
	//console.log();
	const registration = await registerWebhook({
		address: `${TUNNEL_URL}/webhooks/${props.uri}`,
		topic: props.topic,
		accessToken: props.accessToken,
		shop:props.shop,
	});

	if(registration.success){
		console.log('Successfully registered webhook');
	}else{
		console.log('Failed to register webhook: \n', registration.result,);
		console.log('\nregistration = ', registration)
		const {userErrors} = registration.result.data.webhookSubscriptionCreate;
		if(userErrors !== undefined){
			console.log('\nuserErrors = ', userErrors);
		}
	}
	console.log();
	return;
}

app.prepare().then(() => {
	const server = new Koa();
	const router = new Router();
	
	//const redis = new Redis({
	//	port: REDIS_PORT,
	//	host: REDIS_HOST,
	//	family: 4,
	//	password: REDIS_PASSWORD,
	//	db: REDIS_DB_INDEX,
	//});

	const paymentTerms = {
		name: 'Fitscene Sales Channel Plan',
		price: 20.02,
		terms: "$0.99 for every order created",
		capped_ammount: 100,
		trial_days: 0,
		test: true,
	};

	// Valid charge statuses per https://help.shopify.com/en/api/reference/billing/recurringapplicationcharge#activate-2019-10
	const chargeStatus = {
		pending: 'pending',    // The recurring charge is pending.
		accepted: 'accepted',    // The recurring charge has been accepted.
		active: 'active',    // The recuring charge is activated.  This is the only status that actually causes a merchant to be charged.  An accpeted charge is transitioned to active using the acttive endpoint.
		declined: 'declined',  // The recurring charge has been declined.
		expired: 'expired',  // The recurring charge was not accepted within 2 days of being created.
		frozen: 'frozen',  // The recurring charge is on hold due to a shop subscription non-payment.  The charge will re-activate once subscription payments resume.
		cancelled: 'cancelled',  // The developer canceled the charge.
	}

	// Monkey patch
	//server.use((ctx, next) => {
	//	const cookies = new Cookies(ctx.req, ctx.res, {
	//		keys: app.keys,
	//		secure: true,
	//	});
	//
	//	const originalCookieSet = cookies.set.bind(cookies);
	//
	//	const patched = function set(name, value, opts) {
	//		const patch = { sameSite: 'none' };
	//		const patchedOpts = opts ? { ...opts, ...patch } : patch;
	//		return originalCookieSet(name, value, patchedOpts);
	//	};
	//
	//	cookies.set = patched.bind(cookies);
	//	ctx.cookies = cookies;
	//	return next();
	//});

	server.use(session({
			//store: redisStore({
			//	// Options specified here
			//}),
			//store:{
			//	get: async (key, maxAge, { rolling }) => {
			//		console.log('getting session with key, ', key, 'from redis')
			//		redis.get(key, (err, result) => {
//
			//			if(err){
			//				throw new Error(err);
			//			}
//
			//			return result;
			//		})
			//	},
			//	set: async (key, sess, maxAge, { rolling, change }) => {
			//		console.log('setting key, ', key, ' with session, ', sess);
			//		redis.set(key, JSON.stringify(sess), 'PX', maxAge) === null ? console.log('session was not persisted successfully') : null;
			//	},
			//	destroy: async (key) => { 
			//		redis.del(key);
			//	}
			//}
		}, 
		server
	));
	
	// Used for debugging
	server.use(async (ctx, next) => {
		console.log('HIT!');
		await next(ctx);
	});
	
	server.keys = [Shopify.Context.API_SECRET_KEY];

	// setup the logger
	server.use(morgan('combined', {format: 'dev', stream: accessLogStream, immediate: true }));

	server.use(
		createShopifyAuth({
			//prefix: '/test',
			apiKey: SHOPIFY_API_KEY,
			secret: SHOPIFY_API_SECRET_KEY,
			
			async afterAuth(ctx) {
				const { shop, scope, accessToken } = ctx.state.shopify;
				ACTIVE_SHOPIFY_SHOPS[shop] = scopes;
				
				/*ctx.cookies.set('shopOrigin', shop, { httpOnly: false });	
				ctx.cookies.set('accessToken', accessToken);

				router.get(`/activate`, (ctx, next) => {
					console.log('ctx.body = ',ctx.body); 
			
					if(ctx.body.status = 'accepted'){
						console.log('activating charge')
					}
				});*/
				
				// ***********************************
				// Register Uninstall Webhook
				// ***********************************
				// Your app should handle the APP_UNINSTALLED webhook to make sure merchants go through OAuth if they reinstall it
				const registrationResponse = await Shopify.Webhooks.Registry.register({
					shop,
					accessToken,
					path: '/webhooks',
					topic: 'APP_UNINSTALLED',
					//apiVersion: ApiVersion.October20,
					webhookHandler: (_topic, shop, _body) => {
						console.log('App uninstalled');
						delete ACTIVE_SHOPIFY_SHOPS[shop];
					},
				});

				if(registrationResponse.success){
					console.log('Successfully registered webhook!');
				}
				else{
					console.log('Failed to register webhook', registration.result);
				}

				console.log('ctx.query.hmac = ', ctx.query.hmac);

				// ***********************************
				// Setup billing parameters
				// ***********************************
				var billingParams = {
					recurring_application_charge: {
						...paymentTerms,
						return_url: `${HOST}/test/billing/activate?hmac=${ctx.query.hmac}&shop=${shop}`,
					}
				};

				var billingOptions = {
					method: 'POST',
					body: billingParams,
					credentials: 'include',
					headers:{
						'X-Shopify-Access-Token': accessToken,
						'Content-Type': 'application/json'
					}
				};

				// ***********************************
				// Setup webhook parameters
				// ***********************************
				const stringifiedWebhookParams = JSON.stringify({
					webhook: {
						//topic: 'products/create',
						//topic: 'collection_listings/add', 
						topic: 'product_listings/add', 
						address: `${ TUNNEL_URL }/webhooks/product_listings/add`,
						format: 'json',
					}
				});

				const webhookOptions = {
					method: 'POST',
					body: stringifiedWebhookParams,
					credentials: 'include',
					headers: {
						'X-Shopify-Access-Token': accessToken,
						'Content-Type': 'application/json',
					}
				};

				var signedJWT = {'Authorization':null}

				const onVerificationTokenCreated = async (hexAccessToken) => {
					billingParams.recurring_application_charge.return_url = `${billingParams.recurring_application_charge.return_url}${hexAccessToken}`;
				}

				const onShopCreated = (isCreated) => {
					if(isCreated){	
						//create verification token
						MySqlRepositories.companyVerifTokenRepository.createVerifTokenFromShop(shop, onVerificationTokenCreated);
					}
					else{
						console.log('existing shop')
					}
				}

				// ***********************************	
				// Start Fitsee registration process
				// ***********************************
				try{
					await MySqlRepositories.shopRepository.updateShopWithAccessToken(shop, accessToken, onShopCreated)
				}
				catch(err){
					console.error(err);
				}

				// Set the recently created shop to the current session so that subsequect requests will pass verifyRequest Middleware
				ctx.session.shop = shop

				// Create a new application charge.
				fetch(`https://${shop}/admin/webhooks.json`, webhookOptions)
					.then((response) => response.json())
					.then((jsonData) => console.log('webhook response', JSON.stringify(jsonData)))
					.catch((error) => console.log('webhook error', error));
				
				billingOptions = {
					...billingOptions, 
					body: JSON.stringify(billingParams)
				};
			
				// Get recurring application charge data
				async function getCharges(){
					const recurringChargeData = await fetch(`https://${shop}/admin/recurring_application_charges.json`, billingOptions)
						.then((response) => response.json())
						.then((jsonData) => {
							ctx.session[jsonData.recurring_application_charge.charge_id] = jsonData; 
							return jsonData.recurring_application_charge;
						})
						.catch((error) => console.log('error', error));

					// Extract charge_id from decorated_url query string
					const chargeId = recurringChargeData.decorated_return_url.split('?')[1].split('&').filter(param => param.split('=')[0] === 'charge_id')[0].split('=')[1];
					
					// Add the charge_id to shop db entry corresponding to shop_name
					await MySqlRepositories.shopRepository.updateShopWithChargeId(shop, chargeId);
					console.log('recurringChargeData', recurringChargeData);
	
					// Redirect user to charge confirmation page
					ctx.redirect(recurringChargeData.confirmation_url);
				}

				await getCharges();

				//ctx.redirect(`https://${shop}.myshopify.com/admin/oauth/authorize?client_id={SHOPIFY_API_KEY}&scopes=${scopes}&redirect_uri=${'${HOST}/test/pages/index.js'}`);
			},
		}),
	);

	//server.use(webpackMiddleware(webpack(webpackConfig)));
	server.use(graphQLProxy({}));
	//server.use(router.routes());
	//server.use(mount('/test/graphql', graphQLProxy()));
	
	//server.use(sessionLoggging('--Before verifyRequest Middleware--'));
	
	//TODO:  unsecure! needs hmac validation
	router.get('/billing/activate', async (ctx) => {
		var {
			charge_id,
			shop,
		} = ctx.query;

		// drop the '?' at the head of charg_id
		//charge_id = charge_id.slice(1);

		console.log('ctx = ', ctx);
		console.log('charge_id = ', charge_id);
		console.log('recurring_application_charge = ', ctx.session[charge_id]);
		console.log('ctx.session.shop = ', ctx.session.shop);

		var verificationToken = await new Promise((resolve, reject) => {
			MySqlRepositories.shopRepository.getShopByChargeId(charge_id, (shop) => {
				MySqlRepositories.companyRepository.getEnabledByShopName(shop.shop_name, async (enabled) => {
					try{
						// Check if company is already enabled 
						if(enabled === true){
							throw 'billing has already been activated for this shop'
						}
			
						else{
							console.log('shop = ', JSON.stringify(shop));
	
							const resp = await fetch(
								`https://${shop.shop_name}/admin/api/${API_VERSION}/recurring_application_charges/${charge_id}/activate.json`, 
								{
									method: 'POST', 
									headers: {
										'Content-Type': 'application/json',
										'X-Shopify-Access-Token': shop.access_token,
									},
									body: JSON.stringify({
										recurring_application_charge:{										
											"id": charge_id,
											"api_client_id": SHOPIFY_API_KEY,
											status: chargeStatus.accepted,
											"return_url": "http://oxisalechannel.com/retailer/account/company/finishRegistration",
											"decorated_return_url": `http://oxisalechannel.com/retailer/account/company/finishRegistration/?token=${charge_id}`,
											"test": true,
										}
									}),
								}
							);
	
							const jsonData = await resp.json();
							var status = jsonData.recurring_application_charge.status;
	
							console.log('charge status = ', status); 
							console.log('jsonData = ', JSON.stringify(jsonData));
							console.log();
			
							switch(status){
								case chargeStatus.active:
									//set the charge status to the shop db
									MySqlRepositories.shopRepository.setChargeStatus(chargeStatus.accepted, charge_id);									
									//get company verification token and redirect to finish registration
									MySqlRepositories.companyVerifTokenRepository.getVerificationTokenByShopName(shop.shop_name, (verificationToken) => {resolve(verificationToken)});	
									break;
	
								case chargeStatus.declined:
									console.log(`charge id ${charge_id} has been declined by customer`);
									resolve(null);
									break;
	
								default:
									resolve(null);
									break;
							}
						}
					}
					catch(err){
						reject(err);
					}
				});
	
			});
		})
		.then(token => token)
		.catch(err => { throw new Error(err); });

		ctx.redirect(`https://${shop}/admin/apps/${SHOPIFY_API_KEY}?=verificationToken=${verificationToken}`);
		ctx.cookies.set('verificationToken', verificationToken);
		//ctx.headers['verification-token'] =  verificationToken;
		console.log('=== END ===');
		//ctx.redirect(`${HOST}/retailer/account/company/finishRegistration`);
		//ctx.redirect(`https://${shop}/admin/apps/${SHOPIFY_API_KEY}`);
		//ctx.headers['verification-token'] =  verificationToken;
	});

	//TODO:  unsecure! needs hmac validation
	router.get('/finishRegistration', async (ctx) => {
		/*const {
			shop,
		} = ctx.session;*/
		const onShopDetails = ctx => (shopDetails => {
			//console.log('shopDetails = ', shopDetails);
			// redirec to oxisaleschannel retailer page inclding details in query string
			//.log('2: ctx = ', ctx);
			ctx.res.redirect(`${HOST}/retailer/account/company/finishRegistration`)
			ctx.body = shopDetails;
		})(ctx);

		//TODO:  this feels hacky.
		let queryParams = new URLSearchParams(ctx.headers.referer.split('?')[1]);
		const shop = queryParams.get('shop');

		//console.log('\n/finishRegistration, context = ', JSON.stringify(ctx, null, 2)); 
		//console.log('\n/finishRegistration, shop = ', shop);
		console.log();
		
		MySqlRepositories.shopRepository.getAccessTokenByShopName(
			shop, 
			async (accessToken) => {			
				
				try{
					var body = await new Promise((resolve, reject) => {
						fetch(`https://${shop}/admin/api/${API_VERSION}/graphql.json`, {
							method: 'POST',
							credentials: 'inlcude',
							encoding: null,
							headers:{
								//'Content-Encoding': 'gzip',
								'Accept-Encoding': 'gzip, defalte, identify, br',
								'Content-Type': 'application/graphql',
								'X-Shopify-Access-Token': accessToken,
							},
							body: GET_SHOP_DETAILS
						})
						.then(res => {
							if(res.status !== 200) reject(res.statusCode);
							return res.json();
						})
						.then(res => {
							resolve(res);							
						})
						.catch(err => {
							throw new Error(`${res.statusCode}`);
						})
					})
	
					//console.log(shopDetails);
					//if(response.status !== 200) throw new Error(`Error while getting shop details: ${shopDetails.status}`)
					
					// store shop details in shop database
					console.log('body.data.shop = ', JSON.stringify(body.data.shop));
					if(body.data.shop){
						MySqlRepositories.shopRepository.updateShopWithDetailsByShop(shop, body.data.shop);
					}
				}
				catch(err){
					throw new Error(`${err}`);
				}
			}
		);
		ctx.status = 200;
		//console.log('ctx = ', ctx.res);
		//This works but is a fetch redirect (not a page redirect)
		//ctx.redirect(`${HOST}/retailer/account/company/finishRegistration`);

		/*console.log('shopDetails = ', shopDetails);
		// redirec to oxisaleschannel retailer page inclding details in query string
		ctx.redirect(`${HOST}/retailer/account/company/finishRegistration`)
		ctx.body = shopDetails;*/

	});

	router.post("/webhooks", async (ctx) => {
		try {
			await Shopify.Webhooks.Registry.process(ctx.req, ctx.res);
			console.log(`Webhook processed, returned status code 200`);
		}catch (error) {
			console.log(`Failed to process webhook: ${error}`);
		}
	});

	const handleRequest = async (ctx) => {
		await handle(ctx.req, ctx.res);
		ctx.respond = false;
		ctx.res.statuscode = 200;
	}

	router.get("/", async (ctx) => {
		const shop = ctx.query.shop;

		// If this shop hasn't been seen yet, go through OAuth to create a session
		//if(ACTIVE_SHOPIFY_SHOPS[shop] === undefined){
		if(false){
			console.log('Inactive shop: ', shop);
			console.log('ACTIVE_SHOPIFY_SHOPS = ', JSON.stringify(ACTIVE_SHOPIFY_SHOPS));
			ctx.redirect(`/test/auth?shop=${shop}`);
		}
		else{
			// Load app skeleton. Don't include sensitive information here!
			await handleRequest(ctx);
		}
	});
	
	router.get("(/_next/static/.*)", handleRequest);
	router.get("/_next/webpack-hmr", handleRequest);

	// Middleware below this line is only reached if Session is valid
	router.get('(.*)', verifyRequest({authRoute:'/test/auth',fallbackRoute:'/test/auth'}), async (ctx) => {
	//router.get('(.*)', verifyRequest(), async (ctx) => {
	    await handle(ctx.req, ctx.res);
	    ctx.respond = false;
	    ctx.res.statusCode = 200;
	    return
	});

	// Middleware below this line is only reached if JWT token is valid	
	//router.get('*', verifyJWT(), async (ctx) => {
	//    await handle(ctx.req, ctx.res);
	//    ctx.respond = false;
	//    ctx.res.statusCode = 200;
	//    return
	//});
	
	//initialize webhook routes
	initializeWebhookRoutes(server, router);

	/*
	* Returns separate middleware for responding to `OPTIONS` requests with
	* an `Allow` header containing the allowed methods, as well as responding
	* with `405 Method Not Allowed` and `501 Not Implemented` where appropriate.
	*/
	server.use(router.allowedMethods());

	//Wraps all defined routers with error handling middleware
	server.use(async (ctx, next) => {
		try {
			await next();
		}
		catch(e){
			ctx.status = 400;
			ctx.body = `${e.message}`;
			console.log('Error handler: ', e.message);
		}
	})

	//router.rooutes() returns router middleware which dispatcheds a route matching the request
	server.use(router.routes());

	server.listen(port, () => {
		console.log(`> Ready on http://localhost:${port}`);
	});
});
