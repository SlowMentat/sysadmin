##################################################################################
#
# Utility script for deleting elasticsearch indices 
#
##################################################################################


import os
import pprint
import sys
import traceback
import json
import requests

mappingDir = '/home/dbryant/elasticsearch-6.0.1/mapping_backup/'
pp = pprint.PrettyPrinter(indent=2)

headers = {
	'Accept' : 'application/json',
	'Content-Type' : 'application/json'
}

def getUrl(index):
	return "http://localhost:9200/{}".format(index)

confirmed = raw_input("Are you sure you want to delete all indices on this node? [Yes, No]: ").lower()

if(confirmed == 'yes' or confirmed == "y"):
	#Delete all indices

	for filename in os.listdir(mappingDir):
		if filename.endswith('.json'):
			result = requests.delete(getUrl(os.path.splitext(filename)[0]))
			pp.pprint('============== Deletiong index, ' + filename + '==============')
			pp.pprint(result.status_code)
			#pp.pprint(result.json())

	pp.pprint("Successfully deleted all indices")
else:
	pp.pprint("Aborted")

