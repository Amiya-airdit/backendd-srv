/*  */

var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
const axios = require("axios");
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });
// var rowClearingAndGradingConstants = require("../rowClearingAndGrading/rowClearingAndGradingConstants");
// var rowClearingAndGradingLabels = rowClearingAndGradingConstants.labels;
// var rowClearingAndGradingIds = rowClearingAndGradingConstants.ids;
// var assets = require('../../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/assets');

var excelConstants = require('../../Mainfiles/excelConstants');
var commonFunc = require('../../Common/commonFunction');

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
    peLayoutReport: {
        fontSize: 18
    },
    indexPage: {
        fontSize: 20
    }
}
var dateRange;


function generatingPELayoutPDF(body, callback) {
    const data = Object.assign({}, body);

    data['projectId'] = body.taskid;
    
    excelConstants.fetchPEReportsData(data, "PELayingReport", function(resultData) {
        if(resultData.status == 200) {
            let recordsData = resultData.mdpePipes;
            let fittings = resultData.fittings;
            if(Array.isArray(recordsData) && recordsData.length) {
                excelConstants.fetchMDPERemarks(data, function(mdpeRemarks) {

                    preparePELayoutPdf(recordsData, fittings, mdpeRemarks, body, function (response) {
                        callback(response);
                    })
                })
            }
        } else {
            callback({message:commonFunc.messages.noDataFound,status:commonFunc.statusCodes.noDataStatusCode});
        }
    })
}



function preparePELayoutPdf(records, fittings, mdpeRemarks, body, callback) {
    var pdfcontent = [];
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);

    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.peLaying;
        excelConstants.fetchReportNumber(body, function(reportNo) {
            if(dateRange.reportNo)
                reportNo = "";
            prepareProjectDetails(body, reportNo,function (projectDetails, projectData) {
                recordBody = recordBody.concat(projectDetails);
                prepareTablesData(records, fittings, mdpeRemarks, projectData,body, function (tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    prepareSignatures(projectData, function (signatures) {
                        recordBody = recordBody.concat(signatures);
                        var recordTable = {
                            style: "peLayoutReport",
                            table: {
                                // widths: [110, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113, 113],
                                widths: [107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107, 107],
                                body: recordBody,
                                dontBreakRows:true
                            },
                            margin: [0, 10, 0, 0],
                            layout: {
                                defaultBorder: false
                            }
                        }
                        pdfcontent.push(recordTable);
                        // var projectName = body.taskName;
                        // projectName = projectName.replace(/\//g,'');
                        commonFunctions.generatePDF(body, body.taskName, pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
                            // body['projectId'] = body.taskid;
                            // body['reportName'] = 'PELayingReport';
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

    var orgDetails = commonFunctions.getOrgDetails();
   
    var heading = [
        {
            image: orgDetails.staticPages[0].ThinkGasLogoWithName,
            alignment:'center',
            margin:[0,10,0,10],
            fit: [120, 120],
            colSpan:3,
            border:[true,true,true,true]
        },
        {},
        {},
        {
            text:"PE LAYING REPORT",
            fontSize:30,
            bold:true,
            colSpan:13,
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
        {},
        {},
        {},
      
        {
            text:"",
            alignment:'center',
            margin:[0,10,0,10],
            border:[true,true,true,true],
            colSpan:4
        },
        {},
        {},
        {}
    ];

    callback(heading);
}

// function prepareProjectDetails(body, reportNo, callback) {

//     var today = new Date();

//     var dateStr = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
//     var projectDetails = [];
    
//     var timeStamp = today.getTime();
//     timeStamp =  timeStamp.toString().substring(1, 6);
//     tasks.findById(body.taskid, function (err, task) {
//         if (err)
//             console.log("No task found")
//         else {
//             Departments.findById(task.departmentId, function(err, Dept){
//                 if(!err)
//                 task['GA'] = Dept.name;
                

           
              
//             let client = task.clientno || " ";
//             let pmc = task.pmcno || " ";
//             let contractor = task.contractorno || " ";
            
            
//             callback(projectDetails, task);
//             });
//         }
//     });

// }

async function prepareProjectDetails(body, reportNo, callback) {
        const today = new Date();
        const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
        const timeStamp = today.getTime().toString().substring(1, 6);
        const projectDetails = [];
        await client.connect()
        const task =  await client.db("AGPTRIAL").collection("Projects").findOne({ _id: ObjectId.createFromHexString(body.taskid) })
        

        const department =  await client.db("AGPTRIAL").collection("departments").findOne({ _id: ObjectId.createFromHexString(body.taskid) })
        task['GA'] = task ? task.name : "";

        const clients = task.clientno || " ";
        const pmc = task.pmcno || " ";
        const contractor = task.contractorno || " ";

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
            colSpan:18,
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
            text:"GA",
            bold:true,
            border:[true,false,false,false],
            colSpan:2
            },
            {},
            {
            text:": "+task.GA,
            border:[false,false,true,false],
            colSpan:18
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
            text:"Charge Area",
            bold:true,
            border:[true,false,false,false],
            colSpan:2
            },
            {},
            {
            text:": "+task.chargearea,
            border:[false,false,false,false],
            colSpan:13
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
            {},
            {},
            {
            text:"Report Generated Date",
            bold:true,
            border:[false,false,false,false],
            },
            {
            text:": "+dateStr,
            border:[false,false,true,false],
            colSpan:4
            },
            {},
            {},
            {}
            ],
            [
            {
            text:"Name of Contractor",
            bold:true,
            border:[true,false,false,false],
            colSpan:2
            },
            {},
            {
            text:": "+contractor[0].name || "",
            border:[false,false,false,false],
            colSpan:13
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
            {},
            {},
            {
            text:"WO No.",
            bold:true,
            border:[false,false,false,false],
            },
            {
            text:": "+task.ponumber,
            border:[false,false,true,false],
            colSpan:4
            },
            {},
            {},
            {},

            ]
        )
        callback(projectDetails, task);
}


function prepareTablesData(records, fittings, mdpeRemarks, projectData, data, callback) {
    var tablesData = [];
    tablesData.push(
        [
            {
                text:"Coil No",
                alignment:"center",
                bold:true,
                rowSpan:2,
                border:[true,true,true,true]
            },
            {
                text:"AREA (City/Town/Village/Site Location/Landmark)",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
                {
                text:"Asset ID",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"HDD (m.)",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"Moiling (m.)",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"Open Cut (m.)",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"PIPE DIA.",
                fontSize:25,
                alignment:"center",
                bold:true,
                border:[true,true,true,true],
                colSpan:7
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text:"Top Cover",
                alignment:"center",
                border:[true,true,true,true],
                rowSpan:2,
                bold:true
            },
            {
                text:"Warning Mat Length",
                alignment:"center",
                border:[true,true,true,true],
                bold:true,
                rowSpan:2
            },
                {
                text:"FULL ROUND RCC HUME PIPE USED (m.)",
                alignment:"center",
                border:[true,true,true,true],
                rowSpan:2,
                bold:true,
            },
            {
                text:"HALF ROUND RCC HUME PIPE / TILES / PRECAST USED (m.)",
                rowSpan:2,
                alignment:"center",
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"Cleaning & Flushing Date",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"Nitrogen purging & commisoning date",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"Remarks",
                rowSpan:2,
                bold:true,
                alignment:"center",
                border:[true,true,true,true]
            }

            
            
        ],
        
            [
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text:"20 MM",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"32 MM",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"63 MM",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"90 MM",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"125 MM",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"160 MM",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"Total",
                alignment:"center",
                border:[true,true,true,true]
            },
            
            {},
            {},
            {},
            {},
            {},
            {},
            {}
            
        ]
    );

    var rowCount = 1;
    var totalHDDValue = 0;
    var totalMoulingValue = 0;
    var totalOpenCutValue = 0;
    var totalFullRound = 0;
    var totalHalfRound = 0;
    var totalLayingValue = 0;
    
    async.forEachSeries(records, function (excelRecord, nextRecord) {
        // var record = JSON.parse(JSON.stringify(excelRecord));
        
        let record = excelRecord.submittedPipes;
        if(record == undefined) {
            nextRecord();
        }
        let storePipe = excelRecord.storePipes[0];
        let twentyMM, thirtytwoMM, sixtythreeMM, ninetyMM, onetwentyfiveMM, onesixtyMM = " ";
        //HDD
        if(isNaN(parseFloat(record['HDD Length'])))
            record['HDD Length'] = 0;
        else 
            record['HDD Length'] = parseFloat(record['HDD Length']);
        //Mouling
        if(isNaN(parseFloat(record['Moling Length'])))
            record['Moling Length'] = 0;
        else 
            record['Moling Length'] = parseFloat(record['Moling Length']);
        //Open Cut Length
        if(isNaN(parseFloat(record['Open Cut Length'])))
            record['Open Cut Length'] = 0;
        else 
            record['Open Cut Length'] = parseFloat(record['Open Cut Length']);
        //FULL ROUND RCC 
        if(isNaN(parseFloat(record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'])))
            record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'] = 0;
        else 
            record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'] = parseFloat(record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round']);
        //Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)
        if(isNaN(parseFloat(record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'])))
            record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'] = 0;
        else 
            record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'] = parseFloat(record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)']);
        // Top Cover
        if (isNaN(parseFloat(record['Top Cover (Avg in meter)'])))
            record['Top Cover (Avg in meter)'] = 0;
        else
            record['Top Cover (Avg in meter)'] = parseFloat(record['Top Cover (Avg in meter)']);
        // Warmimg mat length
        if (isNaN(parseFloat(record['Warning Mat Length'])))
            record['Warning Mat Length'] = 0;
        else
            record['Warning Mat Length'] = parseFloat(record['Warning Mat Length']);
        
        let total = record['HDD Length']+ record['Moling Length'] + record['Open Cut Length'];

        totalHDDValue = totalHDDValue + record['HDD Length'];
        totalMoulingValue = totalMoulingValue + record['Moling Length'];
        totalOpenCutValue = totalOpenCutValue + record['Open Cut Length'];
        totalFullRound = totalFullRound + record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'];
        totalHalfRound = totalHalfRound + record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'];
        totalLayingValue = totalLayingValue + total;
        total = total?total.toFixed(2):total;
        //  switch(record["Diameter (In MM)"]) {
        switch(record["Diameter (mm)"]) {


            case "20 mm":
                twentyMM = total;
                break;
            case "32 mm":
                thirtytwoMM = total;
                break;
            case "63 mm":
                sixtythreeMM = total;
                break;
            case "90 mm":
                ninetyMM = total;
                break;
            case "125 mm":
                onetwentyfiveMM = total;
                break;
            case "160 mm":
                onesixtyMM =total;
            default:
                break;
        }
        var flushDate = record['Flushing Cleaning'];
        if(record['Flushing Cleaning'])
        {
            let today = new Date(record['Flushing Cleaning']);
            flushDate = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
        }
        var nitroDate = record['Nitro Purging & Commissioning Date'];
        if(record['Nitro Purging & Commissioning Date'])
        {
            let today = new Date(record['Nitro Purging & Commissioning Date']);
            nitroDate = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
        }

        tablesData.push(
            [
                {
                    text:record['Coil Number/Batch Number'],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record['Area (City / Town / Village/site Location / Landmark)'],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:storePipe?storePipe["Asset Id"]:"",
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record['HDD Length']?record['HDD Length'].toFixed(2):record['HDD Length'],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record['Moling Length']?record['Moling Length'].toFixed(2):record['Moling Length'],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record['Open Cut Length']?record['Open Cut Length'].toFixed(2):record['Open Cut Length'],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:twentyMM,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:thirtytwoMM,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:sixtythreeMM,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:ninetyMM,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:onetwentyfiveMM,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:onesixtyMM,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:total,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record['Top Cover (Avg in meter)']?record['Top Cover (Avg in meter)'].toFixed(2):record['Top Cover (Avg in meter)'],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record['Warning Mat Length']?record['Warning Mat Length'].toFixed(2):record['Warning Mat Length'],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round']?record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'].toFixed(2):record['Full Round Rcc Hume Pipe Used (In Mtr)/half Round'],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)']?record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'].toFixed(2):record['Half Round Rcc Hume Pipe / Tiles / Precast Used (In Mtr)'],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:flushDate,
                    alignment:"center",
                    border:[true,true,true,true]
                },
          
                {
                    text:nitroDate,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record['Id_7385589082'],
                    alignment:"center",
                    border:[true,true,true,true]
                }
            ]
        );
        rowCount++;
        nextRecord();
    }, function (err1) {
        tablesData.push(
        [
            {
                text:"FULL ROUND RCC HUME PIPE USED (m.)",
                bold:true,
                border:[true,true,true,true],
                colSpan:15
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
            {},
            {},
            {},
            {},
            {
                text:totalFullRound?totalFullRound.toFixed(2):totalFullRound,
                alignment:"center",
                border:[true,true,true,true]
            },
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
                text:"",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:"",
                alignment:"center",
                border:[true,true,true,true]
            }
        ],
        [
            {
                text:"HALF ROUND RCC HUME PIPE / TILES / PRECAST USED (m.)",
                bold:true,
                border:[true,true,true,true],
                colSpan:15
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
            {},
            {},
            {},
            {},
            {
                text:"",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:totalHalfRound?totalHalfRound.toFixed(2):totalHalfRound,
                alignment:"center",
                border:[true,true,true,true]
            },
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
                text:"",
                alignment:"center",
                border:[true,true,true,true]
            }
        ],
        [
            {
                text:"Total Laying (m.)",
                bold:true,
                border:[true,true,true,true],
                colSpan:3
            },
            {},
            {},
            {
                text:totalHDDValue?totalHDDValue.toFixed(2):totalHDDValue,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:totalMoulingValue?totalMoulingValue.toFixed(2):totalMoulingValue,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:totalOpenCutValue?totalOpenCutValue.toFixed(2):totalOpenCutValue,
                alignment:"center",
                border:[true,true,true,true]
            },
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
                text:totalLayingValue?totalLayingValue.toFixed(2):totalLayingValue,
                alignment:"center",
                border:[true,true,true,true]
            },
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
                text:"",
                alignment:"center",
                border:[true,true,true,true]
            }
         
        ],
        [
            {
                text:" ",
                colSpan:20,
                alignment:"center",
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
                text:"OBJECTS USED",
                bold:true,
                colSpan:9,
                alignment:"center",
                border:[true,true,true,true]
            },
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
                text:"SIZE",
                bold:true,
                colSpan:5,
                alignment:"center",
                border:[true,true,true,true]
            },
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
                 text:"QTY",
                bold:true,
                colSpan:6,
                alignment:"center",
                border:[true,true,true,true]
            },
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
                text:"",
                alignment:"center",
                border:[true,true,true,true]
            }
        ],
        );
        async.forEachSeries(fittings,function(fittingObj, nextFitting) {
            tablesData.push(
                [
                    {
                        text:fittingObj.fitting,
                        bold:true,
                        colSpan:9,
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:fittingObj.size,
                        bold:true,
                        colSpan:5,
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                         text:fittingObj.qty,
                        bold:true,
                        colSpan:6,
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    }
                 
                ]
            );
            
            nextFitting();
        }, function(err3){

            tablesData.push([
                {
                    text:"Remarks :",
                    bold:true,
                    alignment:"left",
                    border:[true,true,false,true]
                },
                {
                    text:" ",
                    colSpan:19,
                    alignment:"center",
                    border:[false,true,true,true]
                },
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
                    text:"",
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:" ",
                    alignment:"center",
                    border:[true,true,true,true]
                },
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
                     text:" ",
                    alignment:"center",
                    border:[true,true,true,true]
                },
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
                    text:"",
                    alignment:"center",
                    border:[true,true,true,true]
                }
             
            ]);
            var count = 1;
            async.forEachSeries(mdpeRemarks, function(mdpeRemark, nextRemark) {
                let remarkObj = mdpeRemark;
                tablesData.push([
                    {
                        text:count+". "+remarkObj['Comments'],
                        colSpan:20,
                        alignment:"left",
                        border:[true,true,true,true]
                    },
                    {
                        text:" ",
                        alignment:"center",
                        border:[false,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
                    {
                        text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                         text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    },

                 
                ]);
                count++;
                nextRemark();

            },
            function(err4) {
                tablesData.push([
                    {
                        text:"Note :",
                        bold:true,
                        alignment:"left",
                        border:[true,true,false,true]
                    },
                    {
                        text:" ",
                        colSpan:19,
                        alignment:"center",
                        border:[false,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
                    {
                        text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                         text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    }
                 
                ],
                [
                    {
                        text:"1. When laid parallel to any existing underground cable, drain or other utilities, the pipeline or main shall be laid with a clear distance of at least 300 mm from existing utility.",
                        alignment:"left",
                        colSpan:20,
                        border:[true,true,true,true]
                    },
                    {
                        text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
                    {
                        text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                         text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    }
                 
                ],
                [
                    {
                        text:"2. While laying more than one new hydrocarbon pipelines or mains in the same trench, clear separation of minimum 500 mm shall be maintained between adjacent pipelines.",
                        alignment:"left",
                        colSpan:20,
                        border:[true,true,true,true]
                    },
                    {
                        text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
                    {
                        text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                         text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    }
                 
                ],
                [
                    {
                        text:"3  GPS Coordinates to be capture at starting Point & End point & at every fitting location.",
                        alignment:"left",
                        colSpan:20,
                        border:[true,true,true,true]
                    },
                    {
                        text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
                    {
                        text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                         text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    }
                 
                ]);
                callback(tablesData);
            });
        })
        
        
    })

}

function prepareSignatures(projectDetails, callback) {
    // if(dateRange.reportNo) {
    //     callback([]);
    // } else {
        var today = new Date();
        var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
        let client = projectDetails.clientno || " ";
        let pmc = projectDetails.pmcno || " ";
        let contractor = projectDetails.contractorno || " ";
        getSignatures(projectDetails, function (contractorSign, clientSign) {
            var signatures = [
                [
                    
                    {
                        text:" ",
                        alignment:"left",
                        colSpan:3,
                        border:[true,true,true,true]
                    },
                    {},{},
                    {
                        text:"Contractor",
                        bold:true,
                        colSpan:8,
                        alignment:"center",
                        border:[true,true,true,true]
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text:"Execution Partner",
                        bold:true,
                        colSpan:9,
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                            text:" ",
                        alignment:"center",
                        border:[true,true,true,true]
                    },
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
                        text:"",
                        alignment:"center",
                        border:[true,true,true,true]
                    }
                ],
                [  {
                    text:"Sign",
                    alignment:"center",
                    colSpan:3,
                    border:[true,true,true,true]
                },
                {},
                {},
                contractorSign,
                {},{},{},{},{}, {},{},
                clientSign,
                {}, {}, {}, {}, {},{},{},{}
                

                ],
                [  {
                    text:"Name",
                    alignment:"center",
                    colSpan:3,
                    border:[true,true,true,true]
                },
                {},{},
                {
                    text:contractor[0].name || " ",
                    colSpan:8,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {},{},{},{},{},{},{},
                {
                    text:pmc[0].name || " ",
                    colSpan:9,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {}, {}, {}, {}, {}, {}, {},{}
                

                ],
                [  {
                    text:"Date",
                    alignment:"center",
                    border:[true,true,true,true],
                    colSpan:3,
                },{},{},
                {
                    text:dateRange.vendorDate,
                    colSpan:8,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {},{},{},{},{},{},{},
                {
                    text:dateRange.vendorDate,
                    colSpan:9,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {}, {}, {}, {}, {}, {}, {},{}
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
                          colSpan: 8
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
                          colSpan: 8
                      };
                      callback(photo);
                  });
          } else {
              photo = {
                  text: "",
                  alignment: "center",
                  border: [true, true, true, true],
                  alignment: "center",
                    colSpan: 8
              };
              callback(photo);
          }
      } else {
          contractorSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 8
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
                          colSpan: 9
                      };
                      callback(photo);
                  })
                  .catch((err) => {
                      photo = {
                          text: "N/A",
                          margin: [0, 10, 0, 10],
                          border: [true, true, true, true],
                          alignment: "center",
                          colSpan: 9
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
              colSpan: 9
          }
          callback(clientSign);
      }
  }


module.exports = {
    generatingPELayoutPDF: generatingPELayoutPDF
}
