/*import {Method, Header} from '@shopify/network';
import {WebhookHeader, Topic} from './types';*/
//{ Method, Header } require('@shopify/network');
//{ WebhookHeader, Topic } require('@shopify/koa-shopify-webhooks/src/types');
require('isomorphic-fetch');
const { receiveWebhook } = require('@shopify/koa-shopify-webhooks');
const { TUNNEL_URL } = process.env;
const {processPayment, onAddProductListings, onAddCollectionListings} = require('./router');


const stringifiedWebhookParams = JSON.stringify({
  webhook: {
    //topic: 'products/create',
    //topic: 'collection_listings/add', 
    topic: 'product_listings/add', 
    //address: `${ TUNNEL_URL }/webhooks/products/create`,
    //address: `${ TUNNEL_URL }/webhooks/collection_listings/add`,
    address: `${ TUNNEL_URL }/webhooks/product_listings/add`,
    format: 'json',
  }
});

//const topicCreateProducts = 'products/create';
const webhookURIs = {
  addProductListings : 'product_listings/add',              //0         
  updateProductListings : 'product_listings/update',        //1
  removeProductListings : 'product_listings/remove',        //2

  addCollectionListings : 'collection_listings/add',        //3
  updateCollectionListings : 'collection_listings/update',  //4
  removeCollectionListings : 'collection_listings/remove',  //5

  createProducts : 'products/create',                       //6
  deleteProducts : 'products/delete',                       //7
  updateProducts : 'products/update',                       //8

  uninstallApp : 'app/uninstall',                           //9
  uninstallShop : 'shop/uninstall',                         //10

  /* 
  * The following 3 webhook URIs are required for GDPR compliance (https://help.shopify.com/en/api/guides/gdpr-resources)
  */

  // If granted access to stores customers or orders
  customerRedact : 'customer/redact',                       //11
  shopRedact : 'shop/redact',             
  // If granted access to customers orders                  //12
  customerDataRequest : 'customer/data_request',            //13

};

const webhookGqlSubTopics = {
  addProductListings : 'PRODUCT_LISTINGS_ADD',              //0
  updateProductListings : 'PRODUCT_LISTINGS_UPDATE',        //1
  removeProductListings : 'PRODUCT_LISTINGS_REMOVE',        //2

  addCollectionListings : 'COLLECTION_LISTINGS_ADD',        //3
  updateCollectionListings : 'COLLECTION_LISTINGS_UPDATE',    //4
  removeCollectionListings : 'COLLECTION_LISTINGS_REMOVE',    //5

  createProducts : 'PRODUCTS_CREATE',               //6
  deleteProducts : 'PRODUCTS_DELETE',               //7
  updateProducts : 'PRODUCTS_UPDATE',               //8
};

const webhookNames = Object.keys(webhookURIs);

async function registerWebhook({
  address,
  topic,
  accessToken,
  shop,
}/*: Options*/) {
  const response = await fetch(`https://${shop}/admin/api/graphql.json`, {
    method: 'POST',
    body: buildQuery(topic, address),
    headers: {
      'X-Shopify-Access-Token': accessToken,
      'Content-Type': 'application/graphql',
    },
  });
  console.log('x-request-id = ', response.headers['_headers']['x-request-id']);
  const result = await response.json();
  
  /*console.log('x-request-id = ', response.Body.headers.Headers['_headers']['x-request-id']);
  console.log('x-request-id = ', response.headers['_headers']['x-request-id'])*/

  if (
    result.data &&
    result.data.webhookSubscriptionCreate &&
    result.data.webhookSubscriptionCreate.webhookSubscription
  ) {
    return {success: true, result};
  } else {
    return {success: false, result};
  }
}

function buildQuery(topic/*: string*/, callbackUrl/*: string*/) {
  return `
    mutation webhookSubscriptionCreate {
      webhookSubscriptionCreate(topic: ${topic}, webhookSubscription: {callbackUrl: "${callbackUrl}"}) {
        userErrors {
          field
          message
        }
        webhookSubscription {
          id
        }
      }
    }
  `;
}

function initializeWebhookRoutes(server, router){  
  //Setup create products webhook
  //router.post('webhooks', `/webhooks/${topicCreateProducts}`, bodyParser(), validateWebhook); 
  //await registerWebhookWrapper(shop, topicCreateProducts, accessToken);

  //Register product_listings webhooks
  const webhook = receiveWebhook({secret: server.keys[0]});
  //router.post(webhookNames[0], `/webhooks/${webhookURIs[webhookNames[0]]}`, webhook, (ctx) => {console.log('received webhook: ', ctx.state.webhook)});  
  router.post(webhookNames[1], `/webhooks/${webhookURIs[webhookNames[1]]}`, webhook, (ctx) => {console.log('received webhook: ', ctx.state.webhook)});  
  router.post(webhookNames[6], `/webhooks/${webhookURIs[webhookNames[6]]}`, webhook, (ctx) => {console.log('received webhook: ', ctx.state.webhook)});  

  //router.post(webhookNames[3], `/webhooks/${webhookURIs[webhookNames[3]]}`, webhook, (ctx) => {console.log('received webhook: ', ctx.state.webhook)});  
  router.post(webhookNames[0], `/webhooks/${webhookURIs[webhookNames[0]]}`, webhook, (ctx) => onAddProductListings(ctx, (param) => console.log(JSON.stringify(param, null, 4)))); 

  //uninstall app
  router.post(webhookNames[9], `/webhooks/${webhookURIs[webhookNames[9]]}`, webhook,  (ctx) => {console.log('received webhook: ', ctx.state.webhook)} ); 

  //uninstall shop
  router.post(webhookNames[10], `/webhooks/${webhookURIs[webhookNames[10]]}`, webhook,  (ctx) => {console.log('received webhook: ', ctx.state.webhook)} ); 

  //router.post(webhookNames[0], `/webhooks/${webhookURIs.addProductListings}`, bodyParser(), validateWebhook, onAddProductListings); 
    //await registerWebhookWrapper({shop:shop, topic:webhookGqlSubTopics[webhookNames[0]], uri:webhookURIs[webhookNames[0]], accessToken:accessToken});

  //router.post(webhookNames[1], `/webhooks/${webhookURIs.updateProductListings}`, bodyParser(), validateWebhook);  
    //await registerWebhookWrapper({shop:shop, topic:webhookGqlSubTopics[webhookNames[1]], uri:webhookURIs[webhookNames[1]], accessToken:accessToken});
  
  //router.post(webhookNames[2], `/webhooks/${webhookURIs.removeProductListings}`, bodyParser(), validateWebhook);  
  //await registerWebhookWrapper(shop, 'product_listings/remove', accessToken);

  //Register collection_listings webhooks
  //router.post(webhookNames[6], `/webhooks/${webhookURIs.addCollectionListings}`, bodyParser(), validateWebhook, onAddCollectionListings); 
    //await registerWebhookWrapper({shop:shop, topic:webhookGqlSubTopics[webhookNames[6]], uri:webhookURIs[webhookNames[6]], accessToken:accessToken});

  //router.post(webhookNames[4], `/webhooks/${webhookURIs.updateCollectionListings}`, bodyParser(), validateWebhook); 
  //await registerWebhookWrapper(shop, 'collection_listings/update', accessToken);
  
  //router.post(webhookNames[5], `/webhooks/${webhookURIs.removeCollectionListings}`, bodyParser(), validateWebhook); 
  //await registerWebhookWrapper(shop, 'collection_listings/remove', accessToken);
}

module.exports = {registerWebhook, initializeWebhookRoutes};