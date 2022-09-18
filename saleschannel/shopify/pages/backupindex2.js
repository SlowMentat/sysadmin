import React from 'react';
import {
	//ResourcePicker,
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
import { Redirect, ResourcePicker } from '@shopify/app-bridge/actions';
import { Context } from '@shopify/app-bridge-react';
import Cookies from 'js-cookie';
//import Cookies from 'cookies';
//import { useQuery, useLazyQuery } from '@apollo/react-hooks';

class Index extends React.Component{
	render(){
	return(
			<Context.Consumer>
			{
				app => {
					if(app){
						app.getState().then(state => console.log(state));
					}

					return(
						<Page
							primaryAction={{
								content: 'Select Products',
							}}
						>
							<ResourcePicker
								resourceTyp="product"
								showVariants={false}
							/>
							<Layout>
								<EmptyState>
									<div>
										'hello'
									</div>								
								</EmptyState>
							</Layout>
						</Page>
					);
				}
			}
				/*{app => (
					<Page 
						primaryAction={{
							content:'Select products',
							//onAction: () => this.setState({open:false}),
						}}>
						<ResourcePicker
							resourceType="Product"
							showVariants={false}
							//open={this.state.open}
							//onSelection={ (resource) => this.handleSelection(resource) }
							//onCancel={ () => this.setState({open:false}) } 
						/>
						{
							!store.get('ids') ? (
								<Layout>
									<EmptyState
										heading="Welcome to Fitscene!"
										action={{
											content:'Finish Registration', 
											onAction: async () => {
												if(app){
													//console.log("app = ", app.getState());
													console.log("this.props = ", this.props);
	
													// get the shop details using graphQl API
													//const { data } = await client.query({
													//	query: GET_SHOP_DETAILS,
													//	context: {
													//		headers:{'X-Shopify-Access-Token':API_KEY}
													//	}
													//});
	
													//console.log("shop details = ", data);
	
													// redirec to external link inclding details in query string
													console.log("About to redirect from shopify app");
  													const redirect = Redirect.create(app);
													
													await fetch(`https://www.oxisalechannel.com/test/finishRegistration`)
													
													redirect.dispatch(
														Redirect.Action.REMOTE,
														{
															url: `https://www.oxisalechannel.com/retailer/account/company/finishRegistration`,
															//url: `https://www.oxisalechannel.com/test/finishRegistration`,
															newContext: true,
														}
													);
												}
												else{
													console.log('app is undefined');
												}
											}
										}}
										image="https://cdn.shopify.com/s/files/1/0757/9955/files/empty-state.svg" >
										<p>
											Merge your apparel and sizing information, and get exposure to an organic, user-driven market place.
										</p>
									</EmptyState>
									{
									//<ResourceListWithProducts />
									}
								</Layout>
							) : (
								<ResourceListWithProducts />
							)
						}
					</Page>
				)}
			{
			//</ApolloConsumer>
			}*/
			</Context.Consumer>

		
	);
	}

}
/*
class Index extends React.Component{

	state={ open: false };
	
	static async getInitialProps(ctx){
		console.log('cookies = ', Cookies.get());

		const {
			cookies
		} = ctx.req.headers;

		return { cookies };
	}

	handleSelection = (resources) => {
		const idsFromResources = resources.selection.map((product) => product.id);

		this.setState({
			open:false,
			//isRegistered: false,
		});

		store.set('ids', idsFromResources);
	};

	render(){
		//const emptyState = !store.get('ids');
		return(
			//<ApolloConsumer>
			<Context.Consumer>
				{app => (
					<Page 
						primaryAction={{
							content:'Select products',
							onAction: () => this.setState({open:false}),
						}}>
						<ResourcePicker
							resourceType="Product"
							showVariants={false}
							open={this.state.open}
							onSelection={ (resource) => this.handleSelection(resource) }
							onCancel={ () => this.setState({open:false}) } 
						/>
						{
							!store.get('ids') ? (
								<Layout>
									<EmptyState
										heading="Welcome to Fitscene!"
										action={{
											content:'Finish Registration', 
											onAction: async () => {
												if(app){
													//console.log("app = ", app.getState());
													console.log("this.props = ", this.props);
	
													// get the shop details using graphQl API
													//const { data } = await client.query({
													//	query: GET_SHOP_DETAILS,
													//	context: {
													//		headers:{'X-Shopify-Access-Token':API_KEY}
													/	}
													//});
	
													//console.log("shop details = ", data);
	
													// redirec to external link inclding details in query string
													console.log("About to redirect from shopify app");
  													const redirect = Redirect.create(app);
													
													await fetch(`https://www.oxisalechannel.com/test/finishRegistration`)
													
													redirect.dispatch(
														Redirect.Action.REMOTE,
														{
															url: `https://www.oxisalechannel.com/retailer/account/company/finishRegistration`,
															//url: `https://www.oxisalechannel.com/test/finishRegistration`,
															newContext: true,
														}
													);
												}
												else{
													console.log('app is undefined');
												}
											}
										}}
										image="https://cdn.shopify.com/s/files/1/0757/9955/files/empty-state.svg" >
										<p>
											Merge your apparel and sizing information, and get exposure to an organic, user-driven market place.
										</p>
									</EmptyState>
									{
									//<ResourceListWithProducts />
									}
								</Layout>
							) : (
								<ResourceListWithProducts />
							)
						}
					</Page>
				)}
			{
			//</ApolloConsumer>
			}
			</Context.Consumer>
		);
	}
}
*/

Index.getInitialProps = async (ctx) => {
	console.log('cookies = ', Cookies.get());

	const {
		cookies
	} = ctx.req.headers;


	return {cookies};
}


export default Index;


