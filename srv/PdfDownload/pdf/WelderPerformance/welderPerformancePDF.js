/*  */

var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
var WPConstants = require("../WelderPerformance/WPConstants");
var WPLabels = WPConstants.labels;
const axios = require("axios");
var WPIds = WPConstants.ids;
var excelConstants = require('../../Mainfiles/excelConstants');
var commonFun = require('../../Common/commonFunction');
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });
var pdfinfo  = {
    title:'AG&P',
    author: 'MM',
    subject: 'Activity Reports',
    keywords: 'ThinkGas'
};
var pageMargins = [25,30,35,30];
var pageOrientation = "landscape";
var pageSize = "A1";
var styles = {
    welderPerformance1:{
        fontSize:16
    },
    indexPage:{
        fontSize:20
    }
};
var dateRange;


function generateWelderPerformPdf(body, callback) {
    body['projectId'] = body.taskid;
    excelConstants.fetchWeldersData(body, function(records) {
        if(records.status==204) {
            callback(records);
        }

        else if(records.status == 500) {
            callback(records);
        } else {
            prepareWPPdf(records, body, function(response) {
                callback(response);
            })
                
        }
    })
}



function prepareWPPdf(records, body, callback) {
    var pdfcontent = [];
    recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);
    prepareHeading(function(heading){
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFun.reportNames.welderPerformance;

        excelConstants.fetchReportNumber(body, function(reportNo) {
            if(dateRange.reportNo)
                reportNo = "";
            prepareProjectDetails(body,reportNo, function(projectDetails, projectData) {
                recordBody = recordBody.concat(projectDetails);
                prepareTablesData(records,projectData, body, function(tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    prepareSignatures(projectData, function (signatures) {
                        recordBody = recordBody.concat(signatures);
                        var recordTable = {
                            style:"welderPerformance",
                            table:{
                                widths:[150,160,160,160,160,160,160,160,160,160,160,160,160,150],
                                body:recordBody,
                                dontBreakRows:true
                            },
                            margin:[0,10,0,0],
                            layout:{
                                defaultBorder:false
                            }
                        }
                        pdfcontent.push(recordTable);
                        commonFunctions.generatePDF(body,body.taskName,pageMargins,pageOrientation,pageSize,pdfinfo,pdfcontent,styles,undefined,function(response){
                            // body['projectId'] = body.taskid;
                            // body['reportName'] = 'WelderPerformanceReport';
                            // excelConstants.saveReportNumber(body, function() {
                                callback(response);
                            // })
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
            alignment:'center',
            margin:[0,10,0,10],
            fit: [120, 120],
            border:[true,true,true,true],
            colSpan:2
        },
        {},
        {
            text:"WELDER PERFORMANCE REPORT",
            fontSize:30,
            bold:true,
            colSpan:10,
            alignment:'center',
            margin:[0,40,0,0],
               border:[true,true,true,true]
        },
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {
            text:" ",
            bold:true,
            border:[true,true,true,true],
            colSpan:2
        },
        {}
    ];

    callback(heading);
}

async function prepareProjectDetails(body,reportNo, callback) {

    var today = new Date();
    
    var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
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
                        text:"Project Name",
                        bold:true,
                        border:[true,true,false,false],
                        colSpan:2
                    },
                    {},
                    {
                        text:": "+task.name,
                        colSpan:12,
                        border:[false,true,true,false]
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {}
                ],
                [
                    {
                        text:"Client",
                        bold:true,
                        border:[true,false,false,false],
                        colSpan:2
                    },
                    {},
                    {
                        text:": "+client[0].name || " ",
                        border:[false,false,false,false],
                        colSpan:8
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text:"Report Generated Date",
                        bold:true,
                        border:[false,false,false,false],
                    },
                    {
                        text:": "+date,
                        border:[false,false,true,false],
                        colSpan:3
                    },
                    {},
                    {}
                ],
                [
                    {
                        text:"Execution Partner",
                        bold:true,
                        border:[true,false,false,false],
                        colSpan:2
                    },
                    {},
                    {
                        text:": "+pmc[0].name || " ",
                        border:[false,false,false,false],
                        colSpan:8
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text:"Period",
                        bold:true,
                        border:[false,false,false,false],
                    },
                    {
                        text:": " + dateRange.vendorDate,
                        border:[false,false,true,false],
                        colSpan:3
                    },
                    {},
                    {}
                ],
                [
                    {
                        text:"Contractor",
                        bold:true,
                        border:[true,false,false,false],
                        colSpan:2
                    },
                    {},
                    {
                        text:": "+contractor[0].name || " ",
                        colSpan:12,
                        border:[false,false,true,false]
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {}
                ]
            );
        
            callback(projectDetails, task);
    }
    else {
        console.log("No Task Found");
    }
    
}

function prepareTablesData(records,projectData, data, callback) {

    var tablesData = [];
    

    tablesData.push( 
        [
            {
                text:"Sr. no.",
                alignment:"center",
                bold:true,
                rowSpan:2,
                border:[true,true,true,true]
            },
            {
                text:"Name Of the Welder",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
              {
                text:"Welder Number",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"Previous",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"Current",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"Joints Welded",
                alignment:"center",
                bold:true,
                rowSpan:2,
                border:[true,true,true,true],
            },
            {
                text:"RT",
                alignment:"center",
                bold:true,
                border:[true,true,true,true],
                colSpan:4
            },
            {},
            {},
            {},
            {
                text:"UT",
                alignment:"center",
                bold:true,
                border:[true,true,true,true],
                colSpan:4
            },
            {},
            {},
            {}
           
        ],
        [
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text:"Review",
                alignment:"center",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"Accepted",
                alignment:"center",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"Repair",
                alignment:"center",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"% Repair of RT",
                alignment:"center",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"UT Taken",
                alignment:"center",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"UT Accepted",
                alignment:"center",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"Repair",
                alignment:"center",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"% Repair of UT",
                alignment:"center",
                bold:true,
                border:[true,true,true,true]
            }
           
        ]);
    var Sno = 1;
    
    var totalJoints = 0;
    var totalRepairs = 0;
    var totalRTAvailable = 0;
    var totalRTReviewed = 0;
    var totalRTRepairPercent = 0;
    var totalUTReviewed = 0;
    var totalUTRepaired = 0;
    var totalUTAccepted = 0;
    var totalUTRepairPercent = 0;
    async.forEachSeries(records,function(record,nextRecord){
        var record = JSON.parse(JSON.stringify(record));
        tablesData.push(
            [
                {
                    text:Sno,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["welderName"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["welderId"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["previously"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["current"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["jointsWelded"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["RTReviewed"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["RTAccepted"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["RTRepair"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["RTRepair%"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["UTReviewed"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["UTAccepted"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["UTRepair"],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record["UTRepair%"],
                    alignment:"center",
                    border:[true,true,true,true]
                }
                
            ]
        );
        Sno++;
        totalJoints = totalJoints+record["current"]+record["previously"];
        totalRepairs = totalRepairs+record["RTRepair"]; 
        totalRTReviewed = totalRTReviewed+record["RTReviewed"];
        totalRTAvailable = totalRTAvailable+ record["RTAccepted"];
        totalUTReviewed = totalUTReviewed+ record["UTReviewed"];
        totalUTRepaired = totalUTRepaired + record["UTRepair"];
        totalUTAccepted = totalUTAccepted + record["UTAccepted"];
        nextRecord();
    },function(err1){
        if(totalRTReviewed != 0) 
        totalRTRepairPercent = ((totalRepairs * 100)/ totalRTReviewed).toFixed(2);
        if(totalUTReviewed != 0) 
        totalUTRepairPercent = ((totalUTRepaired * 100)/ totalUTReviewed).toFixed(2);
        tablesData.push(
            [
                {
                    text:"Total Joints",
                    alignment:"center",
                    colSpan:3,
                    border:[true,true,true,true]
                },
                {},
                {},
                {
                    text:"",
                    alignment:"center",
                    border:[true,true,true,true]
                },
                
                {
                    text:"",
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:totalJoints,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:totalRTReviewed,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:totalRTAvailable,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:totalRepairs,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:totalRTRepairPercent,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:totalUTReviewed,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:totalUTAccepted,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:totalUTRepaired,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:totalUTRepairPercent,
                    alignment:"center",
                    border:[true,true,true,true]
                }
            ],
            [
                {
                    text:" ",
                    alignment:"center",
                    border:[true,true,true,true],
                    colSpan:14
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                    
                },
                {
                   
                }
            ]
        );
        
        callback(tablesData);
    })
   
    
}

function prepareSignatures(projectDetails, callback) {

    var today = new Date();
    var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
    let client = projectDetails.clientno || " ";
    let contractor = projectDetails.contractorno || " ";
    let pmc = projectDetails.pmcno || " ";
    getSignatures(projectDetails, function (contractorSign, pmcSign) {
        var signatures = [
            [
                {
                    text:"CONTRACTOR",
                    bold:true,
                    alignment:'center',
                    border:[true,true,true,true],
                    colSpan:8
                },
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {
                    text:"EXECUTION PARTNER",
                    bold:true,
                    alignment:'center',
                    border:[true,true,true,true],
                    colSpan:6
                },
                {},
                {},
                {},
                {},
                {}
            ],
        
        [
            {
                text:"SIGN",
                bold:true,
                border:[true,true,true,true],
            },
            contractorSign,
            {},
            {},
            {},
            {},
            {},
            {},
            pmcSign,
            {},
            {},
            {},
            {},
            {}
        ],
        [
            {
                text:"NAME",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:contractor[0].name || " ",
                colSpan:7,
                alignment:"center",
                border:[true,true,true,true]
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text:pmc[0].name || " ",
                colSpan:6,
                alignment:"center",
                border:[true,true,true,true]
            },
            {},
            {},
            {},
            {},
            {}
        ],
        [
            {
                text:"DATE",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:dateRange.vendorDate,
                colSpan:7,
                alignment:"center",
                border:[true,true,true,true]
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text:dateRange.vendorDate,
                colSpan:6,
                alignment:"center",
                border:[true,true,true,true]
            },
            {},
            {},
            {},
            {},
            {}
        ]
        ];
        callback(signatures);
    })
    
}

async function getSignatures(projectDetails, callback) {
    try {
        const vendorIds = [
            ObjectId.createFromHexString(projectDetails.contractorno[0]._id),
            ObjectId.createFromHexString( projectDetails.pmcno[0]._id)
        ];
        await client.connect();
        let contractorSign, pmcSign;
        const vendors = await client.db("AGPTRIAL").collection('Vendors').find({ _id: { $in: vendorIds } }).toArray();
        if (vendors.length) {
            let contractorIndex = vendors.findIndex(x => x._id == projectDetails.contractorno[0]._id);
            let pmcIndex = vendors.findIndex(x => x._id == projectDetails.pmcno[0]._id);
            getContractorSign(contractorIndex,vendors,function(contractorSignature) {
                contractorSign = contractorSignature;
                getPmcSign(pmcIndex,vendors,function(pmcSignature) {
                    pmcSign = pmcSignature;
                    callback(contractorSign, pmcSign);
                })
            })
        } else {
            contractorSign = {
                text: "N/A",
                margin: [0, 10, 0, 10],
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 7
            }
            pmcSign = {
                text: "N/A",
                margin: [0, 10, 0, 10],
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 6
            }
            callback(contractorSign, pmcSign);
        }
    } catch (err) {
        console.error("Error fetching vendors:", err);

        const contractorSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 7
        }
        const pmcSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 6
        }
        callback(contractorSign, pmcSign);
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
                        colSpan: 7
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
                        colSpan: 7
                    };
                    callback(photo);
                });
        } else {
            photo = {
                text: "",
                alignment: "center",
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 7
            };
            callback(photo);
        }
    } else {
        contractorSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 7
        }
        callback(contractorSign);
    }
}

async function getBase64FromUrl(url) {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    const base64 = Buffer.from(response.data, "binary").toString("base64");
    return `data:image/jpeg;base64,${base64}`; // adjust MIME if needed
}

function getPmcSign(pmcIndex, vendors, callback) {
    let pmcsign;
    if (pmcIndex != -1) {
        var imageField = vendors[pmcIndex].img;
        if (imageField) {
            getBase64FromUrl(imageField)
                .then((base64Image) => {
                    photo = {
                        image: base64Image,
                        fit: [140, 140],
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 6
                    };
                    callback(photo);
                })
                .catch((err) => {
                    photo = {
                        text: "N/A",
                        margin: [0, 10, 0, 10],
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 6
                    };
                    callback(photo);
                });
        } else {
            photo = {
                text: "",
                alignment: "center",
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 6
            };
            callback(photo);
        }
    } else {
        pmcsign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 6
        }
        callback(pmcsign);
    }
}

module.exports = {
    generateWelderPerformPdf:generateWelderPerformPdf
}