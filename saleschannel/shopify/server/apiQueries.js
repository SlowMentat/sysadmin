import gql from 'graphql-tag';
//const gql = require('graphql-tag');

export const GET_PRODUCTS_BY_ID = gql`
	query getProducts($ids: [ID!]!) {
		nodes(ids: $ids) {
			... on Product {
				title
				handle
				descriptionHtml
				id
				images(first: 1) {
					edges {
						node {
							originalSrc
							altText
						}
					}
				}
				variants(first: 1) {
					edges {
						node {
							price
							id
						}
					}
				}
			}
		}
	}
`;

export const GET_SHOP_DETAILS = gql`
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
