/*  */

var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
const axios = require("axios");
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
var pageSize = "A2";
var styles = {
    DPTReport: {
        fontSize: 18
    }
}
var dateRange;


function generateDPTPdf(body, callback) {
    const data = Object.assign({}, body);

    data['projectId'] = body.taskid;
    excelConstants.fetchDPTReportsData(data, "DPT", function(records) {
        // commonFunctions.getRecordsForGeneration(body, function (records) {
        if (records.status == 500) {
            callback(records);
        } 
        else if(records.status==204) {
            callback(records);
        }else {
            prepareDPTPdf(records, body, function (response) {
                callback(response);
            })
        }
    })
}



function prepareDPTPdf(records, body, callback) {
    var pdfcontent = [];
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);

    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.DPT;
        let details = {};
        if (records.length > 0) {
            let record = JSON.parse(JSON.stringify(records[0]));
            
            details["lightEquipmentUsed"] = record["Id_6283765367"];
            details["dwellTime"] = record["Id_4987627052"];
            details["extentofExamination"] = record["Id_7899091568"];
            details["minimumLightAvailable"] = record["Id_2367543794"];
            details["cleaner"] = record["Id_7744963100"];
            details["penetrant"] = record["Id_4561933481"];
            details["developer"] = record["Id_3572342520"];

            if(record["Id_4937941932"]) {
                let date = new Date(record["Id_4937941932"]);
                details["cleanerExpirationDate"] = date.getDate()+'-'+(date.getMonth()+1)+'-'+date.getFullYear();
            } else {
                details["cleanerExpirationDate"] = record["Id_4937941932"];
            }

            if(record["Id_7710776665"]) {
                let date = new Date(record["Id_7710776665"]);
                details["penetrantExpirationDate"] = date.getDate()+'-'+(date.getMonth()+1)+'-'+date.getFullYear();
            } else {
                details["penetrantExpirationDate"] = record["Id_7710776665"];
            }
            

            if(record["Id_6048570843"]) {
                let date = new Date(record["Id_6048570843"]);
                details["developerExpirationDate"] = date.getDate()+'-'+(date.getMonth()+1)+'-'+date.getFullYear();
            } else {
                details["developerExpirationDate"] = record["Id_6048570843"];
            }

        }
        excelConstants.fetchReportNumber(body, function(reportNo) {
            if(dateRange.reportNo)
                reportNo = "";
            prepareProjectDetails(body, reportNo, details, function (projectDetails, projectData) {
                recordBody = recordBody.concat(projectDetails);
                prepareTablesData(records, body, function (tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    prepareSignatures(projectData, function (signatures) {
                        recordBody = recordBody.concat(signatures);
                        var recordTable = {
                            style: "DPTReport",
                            table: {
                                widths:[100,240,240,240,240,240,240],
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
                            // body['reportName'] = 'DyePenetration';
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
    
    var heading =  [
        {
            image: orgDetails.staticPages[0].ThinkGasLogoWithName,
            alignment:'center',
            margin:[0,10,0,10],
            fit: [100, 100],
            border:[true,true,true,true],
            colSpan:2
        },
        {},
        {
            text:"DYE PENETRANT TEST",
            fontSize:30,
            bold:true,
            colSpan:4,
            alignment:'center',
            margin:[0,40,0,0],
            border:[true,true,true,true]
        },
        {},
        {},
        {},
        {
            text:"",
            border:[true,true,true,true]
        }
    ];

    callback(heading);
}

async function prepareProjectDetails(body, reportNo, details, callback) {

    var today = new Date();

    var dateStr = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    var projectDetails = [];
    
    var timeStamp = today.getTime();
    timeStamp =  timeStamp.toString().substring(1, 6);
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
                        colSpan:5,
                        border:[false,true,true,false]
                    },
                    {},
                    {},
                    {},
                    {}
                ],
                [
                    {
                        text:"Client",
                        colSpan:2,
                        bold:true,
                        border:[true,false,false,false]
                    },
                    {},
                    {
                        text:": "+client[0].name || " ",
                        colSpan:3
                    },
                    {},
                    {},
                    {
                        text:"Date",
                        bold:true
                    },
                    {
                        text:": "+dateStr,
                        border:[false,false,true,false]
                    }
                ],
                [
                    {
                        text:"Execution Partner",
                        colSpan:2,
                        bold:true,
                        border:[true,false,false,false]
                    },
                    {},
                    {
                        text:": "+pmc[0].name || " ",
                        colSpan:3
                    },
                    {},
                    {},
                    {
                        text:dateRange.reportNo?'':"Report No.",
                        bold:true
                    },
                    {
                        text:dateRange.reportNo?'':": "+reportNo,
                        border:[false,false,true,false]
                    }
                ],
                [
                    {
                        text:"Contractor",
                        colSpan:2,
                        bold:true,
                        border:[true,false,false,false]
                    },
                    {},
                    {
                        text:": "+contractor[0].name || "",
                        colSpan:5,
                        border:[false,false,true,false]
                    },
                    {},
                    {},
                    {},
                    {}
                ],
               
                [
                    {
                        text:"Doc. No.",
                        colSpan:2,
                        bold:true,
                        border:[true,false,false,false]
                    },
                    {},
                    {
                        text:": ",
                        colSpan:3
                    },
                    {},
                    {},
                    {
                        text:"Extent of Examination",
                        bold:true

                    },
                    { 
                        text:": "+details["extentofExamination"],
                        border:[false,false,true,false]
                    }
                ],
                [
                    {
                        
                        text:"Ligth Equipment Used",
                        colSpan:2,
                        bold:true,
                        border:[true,false,false,false]
                    },
                    {},
                    {
                        text:": "+ details["lightEquipmentUsed"],
                        colSpan:3
                    },
                    {},
                    {},
                    {
                        text:"Min. Light Avl.",
                        bold:true

                    },
                    {
                        
                        text:": "+details["minimumLightAvailable"],
                        border:[false,false,true,false]
                    }
                ],
               
                [
                    {
                        text:"Dwell time",
                        colSpan:2,
                        bold:true,
                        border:[true,false,false,true]
                    },
                    {},
                    {
                        text:": "+details["dwellTime"],
                        colSpan:5,
                        border:[false,false,true,true]
                    },
                    {},
                    {},
                    {},
                    {}
                ],
                [
                    {
                        text:"Cleaner",
                        decoration: 'underline',
                        colSpan:5,
                        alignment:"center",
                        border:[true,true,false,true]
                    },
                    {},
                    {},
                    {},
                    {},
                    {
                        text:"Penetrant",
                        decoration: 'underline',
                        alignment:"center",
                        border:[false,true,false,true]
                    },
                    {
                        text:"Developer",
                        decoration: 'underline',
                        alignment:"center",
                        border:[false,true,true,true]
                    }
                ],
                [
                    {
                        text:"Mfg make",
                        colSpan:2,
                        border:[true,true,false,true]
                    },
                    {},
                    {
                        text:": "+ details["cleaner"],
                        colSpan:3,
                        alignment:"center",

                        border:[false,true,false,true]
                    },
                    {},
                    {},
                    {
                        text:": "+ details["penetrant"],
                        alignment:"center",

                        border:[false,true,false,true]
                    },
                    {
                        text:": "+ details["developer"],
                        alignment:"center",

                        border:[false,true,true,true]
                    }
                ],
                [
                    {
                        text:"Batch /",
                        colSpan:2,
                        border:[true,true,false,true]
                    },
                    {},
                    {
                        text:": ",
                        colSpan:3,
                        border:[false,true,false,true]
                    },
                    {},
                    {},
                    {
                        text:": ",
                        border:[false,true,false,true]
                    },
                    {
                        text:": ",
                        border:[false,true,true,true]
                    }
                ],
                [
                    {
                        text:"Exp. Date",
                        colSpan:2,
                        border:[true,true,false,true]
                    },
                    {},
                    {
                        text:": "+ details["cleanerExpirationDate"],
                        colSpan:3,
                        alignment:"center",

                        border:[false,true,false,true]
                    },
                    {},
                    {},
                    {
                        text:": "+ details["penetrantExpirationDate"],
                        alignment:"center",

                        border:[false,true,false,true]
                    },
                    {
                        text:": "+ details["developerExpirationDate"],
                        alignment:"center",

                        border:[false,true,true,true]
                    }
                ],
                [
                    {
                        text:"",
                        colSpan:7,
                        border:[true,true,true,true],
                        margin:[0,15,0,0]
                    },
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

function prepareTablesData(records, data, callback) {
    var today = new Date();
    var tablesData = [];
    var timeStamp = today.getTime();
    timeStamp =  timeStamp.toString().substring(1, 6);
    tablesData.push(
        [
            {
                text:"S.no.",
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"Weld joint No.",
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"Assets",
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"Type of Joints",
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"Segment",
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"DPT Result",
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:"Remarks",
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            }
        ]
    );

    var rowCount = 1;
    async.forEachSeries(records, function (record, nextRecord) {
        var record = JSON.parse(JSON.stringify(record));
        
        tablesData.push(
            [
                {
                    text:rowCount,
                    alignment:'center',
                    border:[true,true,true,true]
                },
                {
                    text:record["Id_4255312805"],
                    alignment:'center',
                    border:[true,true,true,true]
                },
                {
                    text:record["assets"],
                    alignment:'center',
                    border:[true,true,true,true]
                },
                {
                    text:record["weldType"],
                    alignment:'center',
                    border:[true,true,true,true]
                },
                {
                    text:record["Id_9803380417"],
                    alignment:'center',
                    border:[true,true,true,true]
                },
                {
                    text:record["Id_7944967986"],
                    alignment:'center',
                    border:[true,true,true,true]
                },
                {
                    text:record["Id_2629607746"],
                    alignment:'center',
                    border:[true,true,true,true]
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
    
    var today = new Date();
    var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    let client = projectDetails.clientno || " ";
    let contractor = projectDetails.contractorno || " ";
    getSignatures(projectDetails, function (contractorSign, clientSign) {
        var signatures = [
            [{
                text: " ",
                border: [true, true, true, true]
            },
            {
                text: "Contractor",
                colSpan: 3,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {},
            {
                text: "Client",
                colSpan: 3,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}


            ],
            [  {
                text:"Sign",
                alignment:"center",
                border:[true,true,true,true]
            },
            contractorSign,
            {},{},
            clientSign,
            {}, {}
            

            ],
            [  {
                text:"Name",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:contractor[0].name || " ",
                colSpan:3,
                alignment:"center",
                border:[true,true,true,true]
            },
            {},{},
            {
                text:client[0].name || " ",
                colSpan:3,
                alignment:"center",
                border:[true,true,true,true]
            },
            {}, {}
            

            ],
            [  {
                text:"Date",
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:dateRange.vendorDate,
                colSpan:3,
                alignment:"center",
                border:[true,true,true,true]
            },
            {},{},
            {
                text:dateRange.vendorDate,
                colSpan:3,
                alignment:"center",
                border:[true,true,true,true]
            },
            {}, {}
            ]
        ];
        callback(signatures);
    })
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
            getContractorSign(contractorIndex,vendors,function(contractorSignature) {
                contractorSign = contractorSignature;
                getClientSign(clientIndex,vendors,function(clientSignature) {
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
                colSpan: 3
            }
            clientSign = {
                text: "N/A",
                margin: [0, 10, 0, 10],
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 3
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
            colSpan: 3
        }
        const clientSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 3
        }
        callback(contractorSign, clientSign);
    }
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
    generateDPTPdf: generateDPTPdf
}
