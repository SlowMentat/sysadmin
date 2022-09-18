import React from 'react';
import App from 'next/app';
import Head from 'next/head';
import {AppProvider} from '@shopify/polaris';
//Since you’ll need Polaris styles to extend across your entire app, 
//they can also be passed down by the Next.js App component.
import '@shopify/polaris/build/esm/styles.css';
import Cookies from 'js-cookie';

import {Provider, Loading} from '@shopify/app-bridge-react';
//import ApolloClient from 'apollo-boost';

import {
	ApolloClient,
	ApolloProvider,
	HttpLink,
	InMemoryCache,
} from '@apollo/client';

//import { ApolloProvider } from 'react-apollo-hooks';
//import { ApolloProvider as ApolloHooksProvider } from "react-apollo-hooks";
//import { ApolloProvider as ApolloHooksProvider } from "@apollo/react-hooks";
import translations from '@shopify/polaris/locales/en.json';
import { AppBridgeContext } from '@shopify/app-bridge-react/context';

const cache = new InMemoryCache();

const client = new ApolloClient({
	// Provide required constructor fields
	
	// Cache used to store query results locally
	cache: cache,
	// GraphQL endpoint ApolloClient will communicate with
	uri: `https://${Cookies.get('shopOrigin')}/admin/api/2020-01/graphql.json`,

	// Provide optional constructor fields
	headers:{
		//...prevContext.headers,
		accept: '*/*',
		'Accept-Encoding': 'gzip, deflate, br',
		'Accept-Language': 'en-US,en;q=0.9',
		'Cache-Control': 'no-cache',
		Connection: 'keep-alive',
		//'Content-Length': 648,
		//'content-type': 'application/json',
		'content-type': 'application/graphql',
		Host: 'www.oxisalechannel.com',
		Origin: `https://${Cookies.get('shopOrigin')}`,
		Pragma: 'no-cache',
		//Referer: 'https://oxisalechannel.com/test/?hmac=2d5f57bbb759a5458bb5887268beb244a3656659d15584dd89f0f7b1f17f7305&locale=en&shop=deezyloopdev.myshopify.com&timestamp=1580105850',
		'Sec-Fetch-Mode': 'cors',
		'Sec-Fetch-Site': 'same-site',
		'X-Shopify-Access-Token': API_KEY,
	},
	credentials: 'include',
});

class MyApp extends App {
  static contextType = AppBridgeContext;

  constructor(props){
    super(props);

    this.state = {
      shopOrigin: Cookies.get('shopOrigin')      
    }
  }
  
  state={
    shopOrigin: Cookies.get('shopOrigin')
  }

  render() {
    const { 
		Component, 
		pageProps 
	} = this.props;
    
	const config = { 
		apiKey: API_KEY, 
		shopOrigin: this.state.shopOrigin, 
		il8b: translations 
	};

	console.log('');
    console.log('shopOrigin = ', this.state.shopOrigin);
	console.log('Component = ', Component);
	console.log('pageProps = ', pageProps);

    return (
              
	  <React.Fragment>
        <Head>
          <title>Sample App</title>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta charSet="utf-8" />
        </Head>
        
		<AppProvider
          shopOrigin={this.state.shopOrigin} 
          apiKey={API_KEY}
          forceRedirect 
          il8n={translations}
        >
          <Provider config={config}>
		    <ApolloProvider client={client}>
				<div>hello</div>
			</ApolloProvider>	
          </Provider>
        </AppProvider>

      </React.Fragment>
    );
  }
}

export default MyApp;
