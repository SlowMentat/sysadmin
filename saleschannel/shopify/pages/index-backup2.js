import React from 'react';
import {
	ResourcePicker,
	EmptyState, 
	Layout, 
	Page, 
	TextStyle 
} from '@shopify/polaris';

import store from 'store-js';
import ResourceListWithProducts from '../components/ResourceList';
//import ApolloClient from 'apollo-boost';
import { GET_SHOP_DETAILS } from '../server/apiQueries.js';
//import { Query } from 'react-apollo';
//import { ApolloConsumer } from 'react-apollo';
import { ApolloConsumer } from '@apollo/client';
import { Redirect } from '@shopify/app-bridge/actions';
import { Context } from '@shopify/app-bridge-react';
import Cookies from 'js-cookie';
//import Cookies from 'cookies';
//import { useQuery, useLazyQuery } from '@apollo/react-hooks';


class Index extends React.Component{
	cosntructor(props){
	}
	
	/*static async function getInitialProps(ctx){
		console.log('cookies = ', Cookies.get());

		const {
			cookies
		} = ctx.req.headers;

		return { cookies };
	}

	function handleSelection = (resources) => {
		const idsFromResources = resources.selection.map((product) => product.id);

		this.setState({
			open:false,
			//isRegistered: false,
		});

		store.set('ids', idsFromResources);
	};*/
	
	
	render(){
		return(
			<div>hello</div>
		);
	}
}



export default Index;
