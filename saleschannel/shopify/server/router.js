require('isomorphic-fetch');
const {MongoRepository, MySqlRepositories} = require('./repository');


const buildGetPublishedProductQuery = (id) => (
	`{
	  product(id: "gid://shopify/Product/${id}") {
	    id
	    handle
	    vendor
	    description
	    createdAt
	    publishedAt
	    collections(first: 2) {
	      edges {
	        cursor
	        node {
	          id
	          handle
	          description
	        }
	      }
	      pageInfo {
	        hasNextPage
	        hasPreviousPage
	      }
	    }
	    featuredImage {
	      id
	      originalSrc
	      altText
	      transformedSrc
	    }
	    images(first: 5) {
	      edges {
	        cursor
	        node {
	          id
	          altText
	          originalSrc
	          transformedSrc
	          metafields(first: 3) {
	            edges {
	              cursor
	              node {
	                id
	                key
	                value
	                valueType
	                description
	                namespace
	              }
	            }
	            pageInfo {
	              hasNextPage
	              hasPreviousPage
	            }
	          }
	        }
	      }
	    }
	    onlineStorePreviewUrl
	    onlineStoreUrl
	    productType
	    publishedOnCurrentPublication
	    tags
	    totalInventory
	    totalVariants
	    variants(first: 5) {
	      edges {
	        cursor
	        node {
	          id
	          defaultCursor
	          displayName
	          availableForSale
	          barcode
	          image {
	            id
	            altText
	            originalSrc
	            transformedSrc
	          }
	        }
	      }
	      pageInfo {
	        hasNextPage
	        hasPreviousPage
	      }
	    }
	  }
	}`
);

async function processPayment(ctx, next){
	console.log('processPayment# ctx: ', ctx);
	if(ctx.query.charge_id){
		const chargeUrl = 'admin/recurring_application_charges';
		const options = {
			credentials: 'inlude',
			headers: {
				'X-Shopify-Access-Token':  ctx.session.accessToken,
				'Content_type': 'applciation/json'
			},
		};
		const optionsWithGet = { ...options, method: 'GET' }
		const optionsWithPost = { ...options, method: 'POST' }
		fetch(`https://${ctx.session.shop}/${chargeUrl}/${ctx.query.charge_id}.json`, optionsWithGet)
			.then((response) => response.json())
			.then((myJson) => {
				console.log(myJson);
				if(myJson.recurring_application_charge.status === 'accepted'){
					const stringifyMyJSON = JSON.stringify(myJson);
					const optionsWithJson = { ...optionsWithPost, body: stringifyMyJson };
					fetch(`https://${ctx.session.shop}/admin/${chargeUrl}/${ctx.query.charge_id}/activate.json`, optionsWithJson)
						.then((response) => response.json())
						.catch((error) => console.log('error', error));
				} else {
					return ctx.redirect('/test/');
				}
			});

		return ctx.redirect('/test/');
	} else {
		await next();
	}
}

async function onAddCollectionListings(ctx, next){
	console.log('Recieved webhook - Collection_listing added');
	return;
}

async function onAddProductListings(ctx, next){
	console.log('Received webhook - Product_listing added\n');
	console.log(ctx);
	console.log('\n');

	const productId = ctx.request.header['x-shopify-product-id'];
	const shop = ctx.request.headers['x-shopify-shop-domain'];
	const apiVersion = ctx.request.headers['x-shopify-api-version'];
	
	const performTask = async (accessToken) => {
		/*
		*Retreive the product json associated with the published product id
		*/
		const response = await fetch(`https://${shop}/admin/api/graphql.json`, {
			method: 'POST',
			body: buildGetPublishedProductQuery(productId),
			headers: {
			  'X-Shopify-Access-Token': accessToken,
			  'Content-Type': 'application/graphql',
			},
		});

		const result = await response.json();
		next(result);
		if(result.errors){
			console.log('\n');
			console.log('locations = ', result.errors[0].locations);
			console.log('\n');
			console.log('path = ', result.errors[0].path);
		}

		//insert product into db
		if(result.data.product)
			//await MongoRepository.insertDocument('products', result.data.product);
			MySqlRepositories.itemRepository.insertItem(result.data.product);
		else
			console.log('\n');
			console.log('result.data.product is ', result.data.product);
		return;
	}
	
	//retrieve from shop databse the accessToken associated with the given shopName
	//TODO:  token will eventually need to be deciphered before adding to response header
	MySqlRepositories.shopRepository.getAccessTokenByShopName(shop, performTask);
}


module.exports = {
	processPayment,
	onAddCollectionListings,
	onAddProductListings
};
