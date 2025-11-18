var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
var pipebookConstants = require("../pipebook/pipebookConstants");
var excelConstants = require('../../Mainfiles/excelConstants');
var excelReports = require('../../excelReports/excelReports')
var commonFunc = require('../../Common/commonFunction');
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
const axios = require("axios");
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });


var pipebookLabels = pipebookConstants.labels;
var pipebookWidgetIds = pipebookConstants.ids;
var pdfinfo  = {
    title:'AG&P',
    author: 'MM',
    subject: 'Activity Reports',
    keywords: 'ThinkGas'
};
var pageMargins = [25,30,35,30];
var pageOrientation = "landscape";
var pageSize = "A0";
var styles = {
    pipebook:{
        fontSize:16
    },
    indexPage:{
        fontSize:30
    }
}
var dateRange;
var clientShortName;

function generatePipebookPdf(body, callback) {
    const data = Object.assign({}, body);

    data['projectId'] = body.taskid;
    excelConstants.fetchPipeData(data, function(pipes) {
        if(pipes.length==0) {
            callback({message:"No records found",status:204})
        }
        else {
            preparePipebookPdf(body, pipes, function(response) {
                callback(response);
            });

        }
      
    })
    
        
}

function preparePipebookPdf(body, pipes, callback) {
    var pdfcontent = [];
        recordBody = [];
        dateRange = excelConstants.dateRangeCalculation(body);

        prepareHeading(function(heading){
            recordBody.push(heading);
            body['projectId'] = body.taskid;
            body['reportName'] = commonFunc.reportNames.pipebook;
            excelConstants.fetchReportNumber(body, function (reportNo) {

                prepareProjectDetails(body, reportNo, function(projectDetails,projectData) {
                    recordBody = recordBody.concat(projectDetails);
                    prepareTablesData(body, pipes, function(tablesData) {
                        recordBody = recordBody.concat(tablesData);
                        prepareHeadersData(projectData,function(headersData) {
                            recordBody = recordBody.concat(headersData);
                            prepareSignatures(projectData, function (signatures) {
                                recordBody = recordBody.concat(signatures);
                                var recordTable = {
                                    style:"pipebook",
                                    table:{
                                        widths:[50,55,120,100,55,70,70,90,77,100,100,100,100,45,100,45,100,110,110,100,100,100,100,100,100,100,100,65,100,65],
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
                                    callback(response);
                                })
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
            text:pipebookLabels.pipeBookHeading,
            fontSize:20,
            bold:true,
            colSpan:24,
            alignment:'center',
            margin:[0,40,0,0],
            fillColor:'#f2f9df',
            border:[true,true,true,true],
            id:"Record"
        }
    ];
    for(var i=0;i<23;i++) {
        heading.push({});
    }
    heading.push({
        text:"",
        colSpan:3,
        alignment:'center',
        margin:[0,10,0,10],
        border:[true,true,true,true]},
        {},{});
    callback(heading);
}

function prepareProjectDetails(body, reportNo, callback) {

    var today = new Date();
    var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
    var projectDetails = [];
    excelReports.getProjectDetails(body, function(task) {
        let projectDate = task.createdDateTime;
        let createdDate = projectDate.getDate()+'-'+(projectDate.getMonth()+1)+'-'+projectDate.getFullYear();
        let client = task.clientno || ' ';
        let pmc = task.pmcno || ' ';
        let contractor = task.contractorno || ' ';
        var docNo;
        if(task.shortname)
        docNo = task.shortname + "/P/" + reportNo;
        else
        docNo = "P/" + reportNo;
        projectDetails.push([{text:pipebookLabels.projectName,bold:true,colSpan:4,border:[true,true,false,false]},{},{},{},{text:":",border:[false,true,false,false]},{text:task.name,colSpan:25,border:[false,true,true,false]},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]);
        projectDetails.push([{text:pipebookLabels.client,bold:true,colSpan:4,border:[true,false,false,false]},{},{},{},{text:":",border:[false,false,false,false]},{text:client[0].name,colSpan:25,border:[false,false,true,false]},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]);
        projectDetails.push([{text:pipebookLabels.pmc,bold:true,colSpan:4,border:[true,false,false,false]},{},{},{},{text:":",border:[false,false,false,false]},{text:pmc[0].name,colSpan:25,border:[false,false,true,false]},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]);
        projectDetails.push([{text:pipebookLabels.contractor,bold:true,colSpan:4,border:[true,false,false,false]},{},{},{},{text:":",border:[false,false,false,false]},{text:contractor[0].name,colSpan:10,border:[false,false,false,false]},{},{},{},{},{},{},{},{},{}, {text:pipebookLabels.documentNo,bold:true,colSpan:4,border:[false,false,false,false]},{},{},{},{text:":",border:[false,false,false,false]},{text:docNo,colSpan:10,border:[false,false,true,false]},{},{},{},{},{},{},{},{},{}]);
        projectDetails.push([{text:pipebookLabels.pipeSize,bold:true,colSpan:4,border:[true,false,false,false]},{},{},{},{text:":",border:[false,false,false,false]},{text:task.pipediameter+ " & " + task.grade,colSpan:25,border:[false,false,true,false]},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]);
        projectDetails.push([{text:pipebookLabels.location,bold:true,colSpan:4,border:[true,false,false,false]},{},{},{},{text:":",border:[false,false,false,false]},{text:task.description,colSpan:25,border:[false,false,true,false]},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]);
        projectDetails.push([
            {
                text:"",
                colSpan:7,
                border:[true,false,false,true]
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text:pipebookLabels.fromJointNumber,
                bold:true,
                colSpan:3,
                border:[false,false,false,true]
            },
            {},
            {},
            {
                text:task.chainagefrom,
                colSpan:2,
                border:[false,false,false,true]
            },
            {},
            {
                text:pipebookLabels.toJointNumber,
                bold:true,
                colSpan:3,
                border:[false,false,false,true]
            },
            {},
            {},
            {
                text:task.chainageto,
                colSpan:2,
                border:[false,false,false,true]
            },
            {},
            {
                text:pipebookLabels.totalLengthSection,
                colSpan:4,
                bold:true,
                border:[false,false,false,true]
            },
            {},
            {},
            {},
            
            {
                text:task.projectlength || "Not Found",
                colSpan:2,
                border:[false,false,false,true]
            },
            {},
            {
                // text:pipebookLabels.totalJointsSection,
                text:'',
                bold:true,
                colSpan:5,
                border:[false,false,false,true]
            },
            {},
            {},
            {},
            {},
            {
                text:'',
                colSpan:2,
                border:[false,false,true,true]
            },
            {}
        ]);
        callback(projectDetails,task);
        
    });

}

/* Added by Gourishankar Karanam */
/* To get past days from current one */
function getPreviousDates(days) {
    var date = new Date();
    var last = new Date(date.getTime() - (days * 24 * 60 * 60 * 1000));
    var day =last.getDate();
    var month=last.getMonth()+1;
    var year=last.getFullYear();
    return day+"-"+month+"-"+year;
}
/* End */

function prepareTablesData(body, pipes, callback) {
    var today = new Date();
    var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
    var tablesData = [];

    tablesData.push([
        {
            text:pipebookLabels.partAHeading,
            colSpan:22,
            alignment:'center',
            fontSize:20,
            bold:true,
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
        {},
        {},
        {},
        {
            text:pipebookLabels.partBHeading,
            colSpan:6,
            fontSize:20,
            bold:true,
            alignment:'center',
            border:[true,true,true,true]
        },
        {},
        {},
        {},
        {},
        {},
        {
            text:pipebookLabels.partCHeading,
            colSpan:2,
            alignment:'center',
            fontSize:20,
            bold:true,
            border:[true,true,true,true]
        },
        {}
    ]);
    tablesData.push([
        {
            text:pipebookLabels.serialNumber,
            rowSpan:2,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.changeInKM,
            rowSpan:2,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.pipeNumber,
            rowSpan:2,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.jointNumber,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.coatingNumber,
            rowSpan:2,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.heatNumber,
            rowSpan:2,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.pipelength,
            colSpan:2,
            border:[true,true,true,true]
        },
        {},
        {
            text:pipebookLabels.wallThickness,
            rowSpan:2,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.bendDetails,
            colSpan:2,
            border:[true,true,true,true]
        },
        {},
        {
            text:pipebookLabels.stringing,
            border:[true,true,true,true]
        },
        
        {
            text:pipebookLabels.welding,
            colSpan:2,
            border:[true,true,true,true]
        },
        {},
        {
            text:pipebookLabels.repairWelding,
            colSpan:2,
            border:[true,true,true,true]
        },
        {},
        {
            text:pipebookLabels.dpt,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.radiography1,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.radiography2,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.ut,
            border:[true,true,true,true]
        },
        
        {
            text:pipebookLabels.preHydroTest,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.jointCoating,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.trenching,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.lowering,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.backfilling,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.dgpsLevel,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.crossing,
            colSpan:2,
            border:[true,true,true,true]
        },
        {},
        {
            text:pipebookLabels.finalHydroTest,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.remarks,
            rowSpan:2,
            border:[true,true,true,true]
        }
    ]);
    tablesData.push([
        {},
        {},
        {},
        {
            text:pipebookLabels.KMJNumber,
            border:[true,true,true,true]
        },
        {},
        {},
        {
            text:pipebookLabels.pipeLengthSingle,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.pipeLengthCumulative,
            border:[true,true,true,true]
        },
        {},
        {
            text:pipebookLabels.bendDetailsDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.bendDetailsText,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.stringingDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.weldingDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.weldingNumber,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.repairWeldingDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.repairWeldingNumber,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.dptDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.radiography1Date,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.radiography2Date,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.utDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.preHydroTestDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.jointCoatingDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.trenchingDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.loweringDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.backfillingDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.crossingDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.dgpsDate,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.crossingDetails,
            border:[true,true,true,true]
        },
        {
            text:pipebookLabels.finalHydroTestDate,
            border:[true,true,true,true]
        },
        {}
    ]);
        
    var rowCount = 1;
    var cummulative = 0;
    async.forEachSeries(pipes, function(record, nextRecord) {
        let weldDate; 
        if(record['Weld Date']){
        weldDate = new Date(record['Weld Date']);
        }
        if (record['Length (m)'] && parseFloat(record['Length (m)']) != NaN) {
            cummulative = cummulative + parseFloat(record['Length (m)']);
        } else {
            cummulative = cummulative+ 0;
        }
        tablesData.push([
            {
                text:rowCount,
                border:[true,true,true,true]
            },
            {
                text:record['KM'],
                border:[true,true,true,true]
            },
            {
                text:record['Pipe No'],
                border:[true,true,true,true]
            },
            {
                text: record['Weld Joint Number'],
                border:[true,true,true,true]
            },
            {
                text:record['Coating No'],
                border:[true,true,true,true]
            },
            {
                text:record['Heat No'],
                border:[true,true,true,true]
            },
            {
                text:record['Length (m)'],
                border:[true,true,true,true]
            },
            {
                text:parseFloat(cummulative).toFixed(2),
                border:[true,true,true,true]
            },
            {
                text:record['Wall Thickness'],
                border:[true,true,true,true]
            },
            {
                text:record['Bend Date'] || " ",
                border:[true,true,true,true]
            },
            {
                text:record["Bend Details"] || " ",
                border:[true,true,true,true]
            },
            {
                text: record['Stringing'],
                border:[true,true,true,true]
            },
            
            {
                text: weldDate? weldDate.getDate() +'-' + (weldDate.getMonth()+1) + '-'+ weldDate.getFullYear():" ",
                border:[true,true,true,true]
            },
            {
                text:record["Welder Id"]?record["Welder Id"].toString():record["Welder Id"],
                border:[true,true,true,true]
            },
            {
                text:record["weldRepair"],
                border:[true,true,true,true]
            },
            {
                text:record["repairWelderId"],
                border:[true,true,true,true]
            },
            {
                text:record["ndtPt"],
                border:[true,true,true,true]
            },
            {
                text:record['Radiography1'],
                border:[true,true,true,true]
            },
            {
                text:record['Radiography2'],
                border:[true,true,true,true]
            },
            {
                text:record['Ultrasonic'],
                border:[true,true,true,true]
            },
            {
                text:record['preHydroDate'],
                border:[true,true,true,true]
            },
            {
                text:record['Coating'],
                border:[true,true,true,true]
            },
            {
                text:record['trenching'],
                border:[true,true,true,true]
            },
            {
                text:record['lowering'],
                border:[true,true,true,true]
            },
            {
                text:record['backfilling'],
                border:[true,true,true,true]
            },
            {
                text:record["DGPS"],
                border:[true,true,true,true]
            },
            {
                text:record["crossings"],
                border:[true,true,true,true]
            },
            {
                text:record["crossingDetails"],
                border:[true,true,true,true]
            },
            {
                text:record["hydrotest"],
                border:[true,true,true,true]
            },
            {
                text:" ",
                border:[true,true,true,true]
            }
        ]);
        rowCount++;
        nextRecord();
    }, function(pipeError) {
        callback(tablesData);
    })
}

function prepareHeadersData(task, callback) {
    // var today = new Date();
    // var currentdate = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
    var headersData = [];
    headersData.push([
        {
            text:pipebookLabels.sectionDetailsHeading,
            colSpan:3,
            border:[true,true,false,true]
        },
        {},
        {},
        {
            text:task.name+ " - "+ task.projectlength,
            colSpan:10,
            border:[false,true,false,true]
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
            text:pipebookLabels.fromKMJointNumber,
            colSpan:3,
            border:[false,true,false,true],
            margin:[40,0,0,0]
        },
        {},
        {},
        {
            text:task.chainagefrom,
            colSpan:3,
            border:[false,true,false,true]
        },
        {},
        {},
        {
            text:pipebookLabels.toKMJointNumber,
            colSpan:3,
            border:[false,true,false,true],
            margin:[20,0,0,0]
        },
        {},
        {},
        {
            text:task.chainageto,
            colSpan:3,
            border:[false,true,false,true]
        },
        {},
        {},
        {
            text:pipebookLabels.sectionLength,
            colSpan:2,
            border:[false,true,false,true],
            margin:[20,0,0,0]
        },
        {},
        {
            text:task.projectlength || "Not Found",
            colSpan:3,
            border:[false,true,true,true]
        },
        {},
        {}
        
        
    ]);
    
    // var headings = [
    //     {
    //         text:pipebookLabels.contractorHeading,
    //         bold:true,
    //         colSpan:19,
    //         alignment:'center',
    //         border:[true,true,true,true]
    //     }
    // ]
    // for(var i=0;i<18;i++) {
    //     headings.push({});
    // }
    // headings.push({
    //     text:pipebookLabels.clientHeading,
    //     bold:true,
    //     alignment:'center',
    //     colSpan:16,
    //     border:[true,true,true,true]
    // })
    // for(var i=0;i<15;i++) {
    //     headings.push({});
    // }
    // headersData.push(headings);
    // var contractorSignature;
    // var vcsSignature;
    
    // contractorSignature = {
    //     // image:"data:image/jpeg;base64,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",
    //     // fit:[100,100],
    //     text:"",
    //     colSpan:18,
    //     alignment:'center',
    //     border:[true,true,true,true]
    // }
    // vcsSignature = {
    //     // image:"data:image/jpeg;base64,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",
    //     // fit:[100,100],
    //     text:"",
    //     colSpan:16,
    //     alignment:'center',
    //     border:[true,true,true,true]
    // }
    
    // var sign = [
    //     {
    //         text:pipebookLabels.sign,
    //         alignment:'center',
    //         border:[true,true,true,true],
    //         margin:[0,0,0,0]
    //     },
    //     {
    //         text:"",
    //         colSpan:18,
    //         alignment:'center',
    //         border:[true,true,true,true]
    //     }
    // ];
    
    // for(var i=0;i<17;i++) {
    //     sign.push({});
    // }
    // sign.push(vcsSignature);
    // for(var i=0;i<15;i++) {
    //     sign.push({});
    // }
    // headersData.push(sign);
    // var name = [
    //     {
    //         text:pipebookLabels.name,
    //         border:[true,true,true,true]
    //     },
    //     {
    //         text:"GS",
    //         colSpan:18,
    //         border:[true,true,true,true]
    //     }
    // ];
    // for(var i=0;i<17;i++) {
    //     name.push({});
    // }
    // name.push({text:"GS",colSpan:16,border:[true,true,true,true]});
    // for(var i=0;i<15;i++) {
    //     name.push({});
    // }
    // headersData.push(name);
    // var date = [
    //     {
    //         text:pipebookLabels.date,
    //         border:[true,true,true,true]
    //     },
    //     {
    //         text:currentdate,
    //         colSpan:18,
    //         border:[true,true,true,true]
    //     }
    // ];
    // for(var i=0;i<17;i++) {
    //     date.push({});
    // }
    // date.push({text:currentdate,colSpan:16,border:[true,true,true,true]});
    // for(var i=0;i<15;i++) {
    //     date.push({});
    // }
    // headersData.push(date);
    callback(headersData);
    
}

function prepareSignatures(projectDetails, callback) {
    // if(dateRange.reportNo) {
    //     callback([]);
    // } else {
        var today = new Date();
        var currentdate = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
        let client = projectDetails.clientno || " ";
        let contractor = projectDetails.contractorno || " ";
        var signatures = [];
        getSignatures(projectDetails, function (contractorSign, clientSign) {
            var headings = [
                {
                    text:pipebookLabels.contractorHeading,
                    bold:true,
                    colSpan:15,
                    alignment:'center',
                    border:[true,true,true,true]
                }
            ]
            for(var i=0;i<14;i++) {
                headings.push({});
            }
            headings.push({
                text:pipebookLabels.clientHeading,
                bold:true,
                alignment:'center',
                colSpan:15,
                border:[true,true,true,true]
            })
            for(var i=0;i<14;i++) {
                headings.push({});
            }
            signatures.push(headings);
            var contractorSignature;
            var vcsSignature;
            
            contractorSignature = {
                // image:"data:image/jpeg;base64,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",
                // fit:[100,100],
                text:"",
                colSpan:14,
                alignment:'center',
                border:[true,true,true,true]
            }
            vcsSignature = {
                // image:"data:image/jpeg;base64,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",
                // fit:[100,100],
                text:"",
                colSpan:15,
                alignment:'center',
                border:[true,true,true,true]
            }
            
            var sign = [
                {
                    text:pipebookLabels.sign,
                    alignment:'center',
                    border:[true,true,true,true],
                    margin:[0,0,0,0]
                },
                contractorSign
            ];
            
            for(var i=0;i<13;i++) {
                sign.push({});
            }
            sign.push(clientSign);
            for(var i=0;i<14;i++) {
                sign.push({});
            }
            signatures.push(sign);
            var name = [
                {
                    text:pipebookLabels.name,
                    alignment: "center",
                    border:[true,true,true,true]
                },
                {
                    text:contractor[0].name || " ",
                    colSpan:14,
                    alignment: "center",
                    border:[true,true,true,true]
                }
            ];
            for(var i=0;i<13;i++) {
                name.push({});
            }
            name.push({text:client[0].name || " ",colSpan:15, alignment:'center',border:[true,true,true,true]});
            for(var i=0;i<14;i++) {
                name.push({});
            }
            signatures.push(name);
            var date = [
                {
                    text:pipebookLabels.date,
                    alignment: "center",
                    border:[true,true,true,true]
                },
                {
                    text:dateRange.vendorDate,
                    colSpan:14,
                    alignment: "center",
                    border:[true,true,true,true]
                }
            ];
            for(var i=0;i<13;i++) {
                date.push({});
            }
            date.push({text:dateRange.vendorDate,colSpan:15,alignment:'center',border:[true,true,true,true]});
            for(var i=0;i<14;i++) {
                date.push({});
            }
            signatures.push(date);
            callback(signatures);
        });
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
                  colSpan: 15
              }
              clientSign = {
                  text: "N/A",
                  margin: [0, 10, 0, 10],
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan: 15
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
              colSpan: 15
          }
          const clientSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 15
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
                          colSpan: 14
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
                          colSpan: 14
                      };
                      callback(photo);
                  });
          } else {
              photo = {
                  text: "",
                  alignment: "center",
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan: 14
              };
              callback(photo);
          }
      } else {
          contractorSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 14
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
                          colSpan: 15
                      };
                      callback(photo);
                  })
                  .catch((err) => {
                      photo = {
                          text: "N/A",
                          margin: [0, 10, 0, 10],
                          border: [true, true, true, true],
                          alignment: "center",
                          colSpan: 15
                      };
                      callback(photo);
                  });
          } else {
              photo = {
                  text: "",
                  alignment: "center",
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan: 15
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
              colSpan: 15
          }
          callback(clientSign);
      }
  }


module.exports = {
    generatePipebookPdf:generatePipebookPdf
}
