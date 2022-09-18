const crypto = require('crypto');
const safeCompare = require('safe-compare');
const dotenv = require('dotenv');
dotenv.config();
const { SHOPIFY_API_SECRET_KEY } = process.env;


/**
*	DEPRICATED:  replaced by receiveWebhook from koa-shopify-webhooks pakage
*	Performs the following checks per https://help.shopify.com/en/api/getting-started/authentication/oauth#verification
*	1.	TODO: nonce is the same one this app provides to shopify during install redirect to permissions prompt	
*	2.  compares the sent hmac with the generated hmac from the request body to verify merchant identity
*	3.  TODO: hostname parameter is a valid hostname, ends with myshopify.com, and does not contain characters other than letters (a-z), numbers (0-9), dots, and hyphens.
*/
function validateWebhook(ctx) {
	console.log(`Request received from webhook:  ${ctx.router.url(ctx._matchedRoutName)}`);
	const hmacHeader = ctx.get('X-Shopify-Hmac-Sha256');
	const body = ctx.request.rawBody;
	const generatedHash = crypto
		.createHmac('sha256', SHOPIFY_API_SECRET_KEY)
		.update(body, 'utf8', 'hex')
		.digest('base64');
	console.log('hmacHeader = ', hmacHeader);
	console.log('generatedHash = ', generatedHash);
	if(safeCompare(generatedHash, hmacHeader)){
		console.log('Success, webhook came from Shopify');
		ctx.res.statusCode = 200;
		return;
	} else {
		console.log('Fail, webhook not from Shopify');
		ctx.res.statusCode = 403;
		return;
	}
} 

module.exports = validateWebhook;
