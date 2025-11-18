var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
const axios = require("axios");
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });
var excelConstants = require('../../Mainfiles/excelConstants');
var commonFun = require('../../Common/commonFunction');


var pdfinfo = {
	title: 'AG&P',
	author: 'MM',
	subject: 'Activity Reports',
	keywords: 'AG&P'
};
var pageMargins = [25, 30, 25, 30];
var pageOrientation = "landscape";
var pageSize = "A1";
var styles = {
	backFillingReport: {
		fontSize: 16
	},
	indexPage: {
		fontSize: 30
	}
}
var dateRange;


function generateLevelAndDGPSPdf(body, callback) {
	excelConstants.fetchLevelAndDGPSData(body, function (records) {
		if (records.status == 204) {
			callback(records);
		}

		else if (records.status == 500) {
			callback(records);
		} else {
			prepareLevelAndDGPSPdf(records, body, function (response) {
				callback(response);
			})

		}
	})
}

function prepareLevelAndDGPSPdf(records, body, callback) {
	var pdfcontent = [];
	recordBody = [];
	dateRange = excelConstants.dateRangeCalculation(body);
	prepareHeading(function (heading) {
		recordBody.push(heading);
		body['projectId'] = body.taskid;
		body['reportName'] = commonFun.reportNames.levelAndDGPS;

		excelConstants.fetchReportNumber(body, function (reportNo) {
			if (dateRange.reportNo)
				reportNo = "";
			prepareProjectDetails(body, reportNo, function (projectDetails, projectData) {
				recordBody = recordBody.concat(projectDetails);
				prepareTablesData(records, function (tablesData) {
					recordBody = recordBody.concat(tablesData);
					prepareSignatures(projectData, function (signatures) {
						recordBody = recordBody.concat(signatures);
						var recordTable = {
							style: "pipebook",
							table: {
								widths: [225, 225, 225, 225, 225, 225, 225, 225, 225, 225],
								body: recordBody,
								dontBreakRows: true
							},
							margin: [0, 10, 0, 0],
							layout: {
								defaultBorder: false
							}
						}
						pdfcontent.push(recordTable);
						commonFunctions.generatePDF(body, body.taskName, pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
							console.log(response)
							callback(response);
						})
					})
				})
			})
		})
	})

}

function prepareHeading(callback) {
	// var orgDetails = commonFunctions.getOrgDetails();

	var orgDetails = commonFunctions.getOrgDetails();
	var heading = [
		{
			image: orgDetails.staticPages[0].ThinkGasLogoWithName,
			alignment: 'center',
			margin: [0, 10, 0, 10],
			fit: [120, 120],
			border: [true, true, true, true]
		},
		{
			text: "INSPECTION REPORT FOR  LEVEL & GPS RECORD AFTER LOWERING",
			fontSize: 20,
			bold: true,
			colSpan: 8,
			alignment: 'center',
			margin: [0, 40, 0, 0],

			border: [true, true, true, true],
			id: "Record1"
		},
		{},
		{},
		{},
		{},
		{},
		{},
		{},
		{
			text: "",
			alignment: 'center',
			margin: [0, 10, 0, 10],
			border: [true, true, true, true]
		}
	];



	callback(heading);
}

async function prepareProjectDetails(body, reportNo, callback) {

	var today = new Date();
	var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
	var projectDetails = [];
	await client.connect();
	let task = await client.db("AGPTRIAL").collection("Projects").findOne({ _id: ObjectId.createFromHexString(body.taskid) })
	if (task) {
		let client = task.clientno || " ";
		let pmc = task.pmcno || " ";
		let contractor = task.contractorno || " ";
		projectDetails.push(
			[
				{
					text: "Project Name",
					bold: true,
					border: [true, true, false, false],
					colSpan: 2
				},
				{},

				{
					text: ": " + task.name,
					colSpan: 8,
					border: [false, false, true, false]
				},
				{},
				{},
				{},
				{},
				{},
				{}
			],
			[
				{
					text: "Client",
					bold: true,
					border: [true, false, false, false],
					colSpan: 2
				},
				{},
				{
					text: ": " + client[0].name || " ",
					colSpan: 4,
					border: [false, false, false, false]
				},
				{},
				{},
				{},
				{
					text: "Format No.:",
					bold: true,
					border: [false, false, false, false],
				},
				{
					text: ": ",
					border: [false, false, true, false],
					colSpan: 3
				},
				{},
				{}
			],
			[
				{
					text: "Execution Partner",
					bold: true,
					border: [true, false, false, false],
					colSpan: 2
				},
				{},
				{
					text: ": " + pmc[0].name || " ",
					colSpan: 4,
					border: [false, false, false, false]
				},
				{},
				{},
				{},
				{
					text: dateRange.reportNo ? '' : "Report No.",
					bold: true,
					border: [false, false, false, false],
				},
				{
					text: reportNo,
					border: [false, false, true, false],
					colSpan: 3
				},
				{},
				{}
			],
			[
				{
					text: "Contractor",
					bold: true,
					border: [true, false, false, false],
					colSpan: 2
				},
				{},
				{
					text: ": " + contractor[0].name || "",
					colSpan: 4,
					border: [false, false, false, false]
				},
				{},
				{},
				{},


				{
					text: "Date",
					bold: true,
					border: [false, false, false, false],
				},
				{
					text: ": " + date,
					border: [false, false, true, false],
					colSpan: 3
				},
				{},
				{}
			],
			[
				{
					text: "Pipe Dia & thickness",
					bold: true,
					border: [true, false, false, false],
					colSpan: 2
				},
				{},

				{
					text: ": ",
					colSpan: 8,
					border: [false, false, true, false]
				},
				{},
				{},
				{},
				{},
				{},
				{}
			],
			[
				{
					text: "Sr. No.",
					alignment: "center",
					border: [true, true, true, true],
					rowSpan: 2
				},
				{
					text: "KM",
					alignment: "center",
					border: [true, true, true, true],
					rowSpan: 2
				},
				{
					text: "Joint Number",
					alignment: "center",
					border: [true, true, true, true],
					rowSpan: 2
				},
				{
					text: "Length",
					alignment: "center",
					border: [true, true, true, true],
					rowSpan: 2
				},

				{
					text: "GPS Coordinate Details",
					alignment: "center",
					border: [true, true, true, true],
					colSpan: 2
				},
				{

				},
				{
					text: "Trench Depth",
					alignment: "center",
					border: [true, true, true, true],
					rowSpan: 2
				},
				{
					text: "Pipe Top Level",
					alignment: "center",
					border: [true, true, true, true],
					rowSpan: 2
				},
				{
					text: "Warning Mat Level",
					alignment: "center",
					border: [true, true, true, true],
					rowSpan: 2
				},
				{
					text: "Remarks",
					alignment: "center",
					border: [true, true, true, true],
					rowSpan: 2
				}
			],
			[
				{
				},
				{
				},
				{
				},
				{
				},

				{
					text: "Latitude",
					alignment: "center",
					border: [true, true, true, true]
				},
				{
					text: "Longitude",
					alignment: "center",
					border: [true, true, true, true]
				},
				{},
				{},
				{},
				{}
			],
		);
		callback(projectDetails, task);
	}
	else {
		console.log("No Task Found");
	}

}

function prepareTablesData(records, callback) {
	var today = new Date();
	var tablesData = [];
	var timeStamp = today.getTime();
	timeStamp = timeStamp.toString().substring(1, 6);

	var rowCount = 1;
	async.forEachSeries(records, function (record, nextRecord) {
		var record = JSON.parse(JSON.stringify(record));
		var lat = " "
		var long = " "
		if (record.geoData) {
			long = record.geoData.geometry != undefined ? record.geoData.geometry.coordinates[0] : " "
			lat = record.geoData.geometry != undefined ? record.geoData.geometry.coordinates[1] : " "
		}

		tablesData.push(
			[
				{
					text: rowCount,
					alignment: 'center',
					border: [true, true, true, true]
				},
				{
					text: record.km,
					alignment: 'center',
					border: [true, true, true, true]
				},
				{
					text: record.jointNo,
					alignment: 'center',
					border: [true, true, true, true]
				},
				{
					text: record.length,
					alignment: 'center',
					border: [true, true, true, true]
				},
				{
					text: lat,
					alignment: 'center',
					border: [true, true, true, true]
				},
				{
					text: long,
					alignment: 'center',
					border: [true, true, true, true]
				},
				{
					text: record.trenchDepth,
					alignment: 'center',
					border: [true, true, true, true]
				},
				{
					text: record.topCover,
					alignment: 'center',
					border: [true, true, true, true]
				},
				{
					text: record.warningMatLevel,
					alignment: 'center',
					border: [true, true, true, true]
				},
				{
					text: " ",
					alignment: 'center',
					border: [true, true, true, true]
				}
			]


		);
		rowCount++;
		nextRecord();
	}, function (err1) {
		callback(tablesData);
	})

}


function prepareSignatures(projectDetails, callback) {
	// if(dateRange.reportNo) {
	//     callback([]);
	// } else {
	var today = new Date();
	var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
	let client = projectDetails.clientno || " ";
	let contractor = projectDetails.contractorno || " ";
	getSignatures(projectDetails, function (contractorSign, clientSign) {
		var signatures = [
			[
				{
					text: "Remarks",
					bold: true,
					border: [true, true, false, true]
				},
				{
					text: " ",
					colSpan: 9,
					alignment: "center",
					border: [false, true, true, true]
				}, {}, {}, {}, {}, {}, {}, {}, {}
			],
			[
				{
					text: "Contractor",
					bold: true,
					colSpan: 6,
					alignment: "center",
					border: [true, true, true, true]
				},
				{},
				{},
				{},
				{},
				{},
				{
					text: "Client",
					bold: true,
					colSpan: 4,
					alignment: "center",
					border: [true, true, true, true]
				},
				{},
				{},
				{}
			],
			[
				{
					text: "Sign",
					alignment: "center",
					border: [true, true, true, true]
				},
				contractorSign,
				{},
				{},
				{},
				{},
				clientSign,
				{},
				{},
				{}
			],
			[
				{
					text: "Name",
					alignment: "center",
					border: [true, true, true, true]
				},
				{
					text: contractor[0].name || " ",
					colSpan: 5,
					alignment: "center",
					border: [true, true, true, true]
				},
				{},
				{},
				{},
				{},
				{
					text: client[0].name || " ",
					colSpan: 4,
					alignment: "center",
					border: [true, true, true, true]
				},
				{},
				{},
				{}
			],
			[
				{
					text: "Date",
					alignment: "center",
					border: [true, true, true, true]
				},
				{
					text: dateRange.vendorDate,
					colSpan: 5,
					alignment: "center",
					border: [true, true, true, true]
				},
				{},
				{},
				{},
				{},
				{
					text: dateRange.vendorDate,
					colSpan: 4,
					alignment: "center",
					border: [true, true, true, true]
				},
				{},
				{},
				{}
			]
		];
		callback(signatures);
	})
	// }
}

async function getBase64FromUrl(url) {
	const response = await axios.get(url, { responseType: "arraybuffer" });
	const base64 = Buffer.from(response.data, "binary").toString("base64");
	return `data:image/jpeg;base64,${base64}`; // adjust MIME if needed
}
async function getSignatures(projectDetails, callback) {
	try {
		const vendorIds = [
			ObjectId.createFromHexString(projectDetails.contractorno[0]._id),
			ObjectId.createFromHexString(projectDetails.clientno[0]._id)
		];
		await client.connect();
		const vendors = await client.db("AGPTRIAL").collection('Vendors').find({ _id: { $in: vendorIds } }).toArray();
		let contractorSign, clientSign;
		if (vendors.length) {
			let contractorIndex = vendors.findIndex(x => x._id == projectDetails.contractorno[0]._id);
			let clientIndex = vendors.findIndex(x => x._id == projectDetails.clientno[0]._id);
			getContractorSign(contractorIndex, vendors, function (contractorSignature) {
				contractorSign = contractorSignature;
				getClientSign(clientIndex, vendors, function (clientSignature) {
					clientSign = clientSignature;
					callback(contractorSign, clientSign);
				})
			})
		} else {
			contractorSign = {
				text: "N/A",
				margin: [0, 10, 0, 10],
				border: [true, true, true, true],
				alignment: "center",
				colSpan: 5
			}
			clientSign = {
				text: "N/A",
				margin: [0, 10, 0, 10],
				border: [true, true, true, true],
				alignment: "center",
				colSpan: 4
			}
			callback(contractorSign, clientSign);
		}
	} catch (err) {
		console.error("Error fetching vendors:", err);
		const contractorSign = {
			text: "N/A",
			margin: [0, 10, 0, 10],
			border: [true, true, true, true],
			alignment: "center",
			colSpan: 5
		}
		const clientSign = {
			text: "N/A",
			margin: [0, 10, 0, 10],
			border: [true, true, true, true],
			alignment: "center",
			colSpan: 4
		}
		callback(contractorSign, clientSign);

	}
}

function getContractorSign(contractorIndex, vendors, callback) {
	let contractorSign;
	if (contractorIndex != -1) {
		var imageField = vendors[contractorIndex].img;
		if (imageField) {
			getBase64FromUrl(imageField)
				.then((base64Image) => {
					photo = {
						image: base64Image,
						fit: [140, 140],
						border: [true, true, true, true],
						alignment: "center",
						colSpan: 5
					};
					callback(photo);
				})
				.catch((err) => {
					console.error("Error fetching vendors:", err);
					photo = {
						text: "N/A",
						margin: [0, 10, 0, 10],
						border: [true, true, true, true],
						alignment: "center",
						colSpan: 5
					};
					callback(photo);
				});
		} else {
			photo = {
				text: "",
				alignment: "center",
				border: [true, true, true, true],
			};
			callback(photo);
		}
	} else {
		contractorSign = {
			text: "N/A",
			margin: [0, 10, 0, 10],
			border: [true, true, true, true],
			alignment: "center",
			colSpan: 5
		}
		callback(contractorSign);
	}
}

function getClientSign(clientIndex, vendors, callback) {
	let clientSign;
	if (clientIndex != -1) {
		var imageField = vendors[clientIndex].img;
		if (imageField) {
			getBase64FromUrl(imageField)
				.then((base64Image) => {
					photo = {
						image: base64Image,
						fit: [140, 140],
						border: [true, true, true, true],
						alignment: "center",
						colSpan: 4
					};
					callback(photo);
				})
				.catch((err) => {
					photo = {
						text: "N/A",
						margin: [0, 10, 0, 10],
						border: [true, true, true, true],
						alignment: "center",
						colSpan: 4
					};
					callback(photo);
				});
		} else {
			photo = {
				text: "",
				alignment: "center",
				border: [true, true, true, true],
			};
			log("Done: getPhoto with no image.");
			callback(photo);
		}
	} else {
		clientSign = {
			text: "N/A",
			margin: [0, 10, 0, 10],
			border: [true, true, true, true],
			alignment: "center",
			colSpan: 4
		}
		callback(clientSign);
	}
}

module.exports = {
	generateLevelAndDGPSPdf: generateLevelAndDGPSPdf
}