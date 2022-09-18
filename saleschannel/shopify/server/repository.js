const MongoClient = require('mongodb').MongoClient;
const mysql = require('mysql');
const assert = require('assert');

const user = encodeURIComponent('oxi');
const password = encodeURIComponent('feisthmiki#10');
const authMechanism = 'DEFAULT';

const dotenv = require('dotenv');
dotenv.config();
const { MYSQL_DB, MYSQL_USER, MYSQL_PASSWORD, MYSQL_HOST } = process.env;

//database connection url
const url = `mongodb://${user}:${password}@localhost:27017/?authMechanism=${authMechanism}`;
//database name
const dbName = 'test2';	

const crypto = require('crypto');
const safeCompare = require('safe-compare');



const pool = mysql.createPool({
	connectionLimit : 10,
	host : MYSQL_HOST,
	user : MYSQL_USER,
	password : MYSQL_PASSWORD,
	database : MYSQL_DB,
	typeCast: function castField(field, useDefaultTypeCasting){

		if((field.type === 'BIT') && (field.length === 1)){
			var bytes = field.buffer();
			return (bytes[0] === 1);
		}

		return useDefaultTypeCasting();
	}
});

const executeMySqlPooledQuery = function(query, onSuccess){
	//console.log("\n");
	//console.log(query);
	try{
		pool.getConnection(function(err, connection){
			if(err) throw err; //not connected!
			//Us the connection
			connection.query(query, function(error, results, fields){
				onSuccess(results)
				//when done with connection, release it
				connection.release();
				//handle error after release
				if (error) throw error;
				//don't use the connection here, it has been returned to the pool.
			});
		});
	}

	catch(e){
		logger.error(e);
	}
}

const executeMongoQuery = function(collectionName, documentObj, query){
	const client = new MongoClient(url);	
	client.connect(function(err){
		assert.equal(null, err);
		console.log('\n');
		console.log("Connected successfully to mongo db server");
		const db = client.db(dbName);		
		const collection = db.collection(collectionName);
		query(collection, documentObj, function(result){
			console.log('\n');
			console.log(JSON.stringify(result, null, 3));
			client.close();
		});
	});
}

const insertDocuments = function(collection, documentObjs, callback){
	return collection.insertMany(
		documentObjs, 
		function(err, result){
			assert.equal(err, null);
			console.log('\n');
			console.log('insert documents in collection');
			callback(result);
		});
}

const insertDocument = function(collection, documentObj, callback){
	return collection.insertOne(
		documentObj, 
		function(err, result){
			assert.equal(err, null);
			console.log('\n');
			console.log('insert documents in collection');
			callback(result);
		});
}



const MySqlRepositories = {
	itemRepository : {
		insertItem : (product) => executeMySqlPooledQuery(`INSERT INTO item (id, apparel_type, product, created_on, platform) VALUES (unhex(replace(uuid(),'-','')), 1, replace('${JSON.stringify(product)}', '"', '\\"'), TIMESTAMP(CURDATE(),CURTIME()), "shopify" )`, (results) => console.log(results)),
		//updateItem : (payload) => ()
	},

	//NOTE: shopRepository contains methods that should only be invoked during app installation from shopify website
	shopRepository : {

		//returns true if account is new, otherwise return false
		//@param shop:  		url of the online retailer
		//@param accessToken: 	accessToken granted after successful authentication.
		updateShopWithAccessToken : (shop, accessToken, next) => {
			return executeMySqlPooledQuery(`SELECT id_text FROM shop WHERE shop_name="${shop}"`, (result) => {
				var isNewShop = false;
				console.log('');
				console.log('#updateShopWithAccessToken: result[0] = ', result[0]);
				console.log('shop = ', shop);
				console.log('accessToken = ', accessToken);
				console.log('');
				if(result[0] !== undefined){
					executeMySqlPooledQuery(`UPDATE shop SET shop_name="${shop}", access_token="${accessToken}" where id_text="${result[0].id_text}"`, (results) => console.log('updating shop with new access token.  result: ', result))
				}else{
					executeMySqlPooledQuery(`INSERT INTO shop (id, shop_name, platform_id, access_token) VALUES (unhex(replace(uuid(),'-','')), "${shop}", 1, "${accessToken}")`, (results) => console.log('creating new shop.  result: ', results))
					isNewShop = true;
				}

				next(isNewShop);
				//return isNewShop
			});	
		},
		updateShopWithChargeId : (shop, chargeId) =>{
			try{
				return executeMySqlPooledQuery(`UPDATE shop SET charge_id = "${chargeId}" where shop_name = "${shop}"`, result => console.log(`updated shop with charge_id = ${chargeId}`));
			}
			catch(err){
				console.error(err);
			}
		},
		updateShopWithDetailsByShop : (shop, details) => {
			try{
				executeMySqlPooledQuery(`UPDATE shop SET details = '${JSON.stringify(details)}' WHERE shop_name = "${shop}"`, result => {
					return;
				});
			}
			catch(err){
				console.log(err);
			}
		},
		getShopByChargeId : (chargeId, next) => {
			try{
				executeMySqlPooledQuery(`SELECT shop_name, access_token, charge_id FROM shop where charge_id="${chargeId}"`, result => {
					if(result[0] !== undefined){
						next(result[0]);
					}else{
						throw `shop with charge id, ${chargeId} not found`;
					}
				});
			}
			catch(err){
				console.error(err);
			}
		},
		getShopNameByChargeId : (chargeId, next) => {
			try{
				return executeMySqlPooledQuery(`SELECT shop_name FROM shop WHERE charge_id="${chargeId}"`, result => {
					if(result[0] !== undefined){
						console.log('#getShopNameByChargeId: shop_name = ', JSON.stringify(result[0]));
						next(result[0].shop_name);
					}else{
						throw 'Attempted to access charge id from a non-existent shop';
					}
				});
			}
			catch(err){
				console.error(err);
			}
		},
		getAccessTokenByShopName: (shopName, next) => {
			console.log(`SELECT access_token FROM shop WHERE shop_name="${shopName}"`);
			executeMySqlPooledQuery(`SELECT access_token FROM shop WHERE shop_name="${shopName}"`, (results) => {
				if(results[0] !== undefined){
					//Call the next operation passing on accessToken
					next(results[0].access_token);
				}else{
					console.log('result[0] is undefined');
				}
			});
		},
		setChargeStatus: (chargeStatus, chargeId) => {
			executeMySqlPooledQuery(`UPDATE shop SET charge_status="${chargeStatus}" WHERE charge_id="${chargeId}"`, result => {

			})
		},
	},
	companyRepository: {
		getEnabledByShopName: (shopName, next) => {
			try{
				return executeMySqlPooledQuery(`SELECT enabled FROM company WHERE shop_name = "${shopName}"`, (result) => {
					console.log('#getEnabledByShopName: enabled = ', JSON.stringify(result));
					if(result[0] !== undefined){
						next(result[0].enabled);
					}
					else{
						throw 'no company associated with shop name';
					}
				});
			}
			catch(err){
				console.error(err);
			}
		},
		/*getEnabledByShopName: (shopName, next) => {
			try{
				return executeMySqlPooledQuery(`SELECT enabled FROM company WHERE shop_name = "${shopName}"`, (result) => {
					console.log('#getEnabledByShopName: enabled = ', JSON.stringify(result));
					if(result[0] !== undefined){
						next(result[0].enabled);
					}
					else{
						throw 'no company associated with shop name';
					}
				});
			}
			catch(err){
				console.error(err);
			}
		}*/
	},
	//company_verification_token repository
	companyVerifTokenRepository: {

		createVerifTokenFromShop: (shop, next) => {

			console.log('creating verification token');
			const expiration = 60 * 24;
			const calculateExpiryDate = (expiryTimeInMinutes) => (`TIMESTAMPADD(MINUTE, ${expiryTimeInMinutes}, TIMESTAMP(NOW()))`);

			const createVerifToken = (companyId, next) => {

				crypto.randomBytes(127, (err, buffer) => {
					console.log('#createVerifToken: companyId = ', companyId)

					if (err) throw err;
					const hexToken = buffer.toString('hex');
			
					//add new token to company_verification_topken table
					executeMySqlPooledQuery(
						`INSERT INTO company_verification_token (id, expiry_date, token, company_id) ` +
						`VALUES (` +
							`unhex(replace(uuid(), '-', '')), ` +
							`${calculateExpiryDate(expiration)}, ` +
							`unhex("${hexToken}"), ` +
							`unhex(replace('${companyId}', '-', ''))` +
						`)`, 
						(results) => {
							console.log('created new company_verification_token for ', shop);
						}
					);

					next(hexToken);
				});
			}

			executeMySqlPooledQuery(`SELECT id_text FROM company WHERE shop_name = "${shop}"`, (companies) => {

				var company = companies[0];
				console.log('company query reslut = ', company);

				//company doesn not currently exist
				if(company === undefined){
					
					console.log('no corresponding company id for shop name, ', shop, ".  Proceeding to provisioning company for ", shop);

					try{
						//company has yet to be provisioned. This will occur during account creation if first installing app on shopify platform
						//force provisioning of company entry with the provided shop name.
						executeMySqlPooledQuery(
							`INSERT INTO company (id, enabled, shop_name) VALUES (unhex(replace(uuid(), '-', '')), 0, "${shop}") `,
							(results) => {
								executeMySqlPooledQuery(
									`SELECT id_text FROM company WHERE shop_name = "${shop}"`, 
									(companies) => { 
										console.log('RESULT = ', JSON.stringify(companies));
										if( companies[0] ){
											createVerifToken(companies[0].id_text, next);
										}else{
											throw ('company id with shop name,' + shop + 'does not exist even after provisioning');
										}
									}
								);
							}				
						);
					}catch(err){
						console.log(err);
					}
				}

				//company is already provisioned and has just added an additional shop
				else{
					createVerifToken(company.id_text, next);					
				}
			});
		},

		getVerificationTokenByShopName: (shopName, next) => {
			try{
				executeMySqlPooledQuery(`SELECT hex(token) as token FROM company_verification_token cvt JOIN company c ON c.id=cvt.company_id WHERE c.shop_name="${shopName}"`, (result) => {
					console.log('#getVerificationTokenByShopName: result = ', JSON.stringify(result));
					if(result[0] !== undefined){
						next(result[0].token);
					}
					else{
						throw 'no verification token associated with shop name';
					}
				});
			}
			catch(err){
				console.error(err);
			}			
		}
	}
}

const MongoRepository = {
	insertDocument: (collectionName, documentObj) => {
		executeMongoQuery(collectionName, documentObj, insertDocument)
	},
	insertDocuments: (collectionName, documentObj) => {
		executeMongoQuery(collectionName, documentObj, insertDocuments)
	},
}

module.exports = {MySqlRepositories, MongoRepository};

