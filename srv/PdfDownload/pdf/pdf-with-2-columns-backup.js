var PdfPrinter = require('../node_modules/pdfmake/src/printer');
var path = require('path');
var fs = require('fs');
var ObjectID = require("bson-objectid");
var forms = require('../Forms/formsz');
var async = require('async');
var widgetkeys = require('../Common/fielddetailskeys');
var fielddetails = require('../Forms/models/fieldDetails');
var widgetProperties = require('../Common/fielddetailskeys').properties;
var widgetTypes = require('../Common/fielddetailskeys').fieldTypes;
var Formsz = require('../Forms/models/formsz');
var assignments = require('../tasks/models/taskAssignments');
var tasks = require('../tasks/models/tasks');
var projects = require('../Project/models/projectModel');
var orgInfo = require('../models/organizationalinfo');
var constants = require('../Common/constants');
var exportFile = require('../shared/ExportsData/exportFiles');
const assert = require('assert');
const mongodb = require('mongodb');
var Grid = require('gridfs-stream');

var fonts = {
    Roboto: {
        normal: path.join(__dirname, '../', 'public', '/fonts/Roboto-Regular.ttf'),
        bold: path.join(__dirname, '../', 'public', '/fonts/Roboto-Medium.ttf'),
        italics: path.join(__dirname, '../', 'public', '/fonts/Roboto-Italic.ttf'),
        bolditalics: path.join(__dirname, '../', 'public', '/fonts/Roboto-MediumItalic.ttf')
    }
}

var orgDetails;
getOrg_Details();
function getOrg_Details() {
    orgInfo.find({}, function (err, data) {
        // console.log("data", data);
        orgDetails = data[0];
    })
}

var printer = new PdfPrinter(fonts);
var pdfinfo = {
    title: 'AG&P',
    author: 'Akhil Gangula',
    subject: 'Records Information',
    keywords: 'AG&P'
}

var styles = {
    recordTable: {
        color: '#252525',
        fontSize: 10
    },
    recordData: {
        fontSize: 12
    },
    recordInfo: {
        fontSize: 10
    }
}

var recordInfoBreak = [
    {
        text: "",
        margin: [0, 2, 0, 0],
        border: [true, true, true, false]
    }
]
var gfs;
intiateGridfs();
function intiateGridfs() {
    // console.log("grid called");
    mongodb.MongoClient.connect(constants.connectionURL, function (error, client) {
        assert.ifError(error);
        const db = client.db(constants.db);
        gfs = Grid(db);
        // console.log("grid inititaed")
    })
}

function generate(body, callback) {
    getRecordsForGeneration(body, function (records) {
        if (records.status == 500) {
            callback({ message: "Something went wrong", status: 500 });
        } else {
            forms.formfields(body.formid, function (widgetData) {
            // getFormWidgets(body,function(widgetData){
                if (widgetData.status == 500) {
                    callback({ message: "Something went wrong", status: 500 });
                } else {
                    var commonLayout = [];
                    var recordcount = 0;
                    getRecordsInfo(body, function (recordDetails) {
                        if (recordDetails.status == 500) {
                            callback({ message: "Something went wrong", status: 500 });
                        } else {
                            prepareFrontPage(body, recordDetails, records.length, function (startPage) {
                                commonLayout = commonLayout.concat(startPage);
                                async.forEachSeries(records, function (record, nextrecord) {
                                    var recordBody = [];
                                    recordcount++;
                                    console.log("recordcount", recordcount);
                                    var recordHeading = [
                                        {
                                            text: "Record " + recordcount,
                                            margin: [15, 0, 0, 0],
                                            color: "white",
                                            alignment: "center",
                                            fillColor: "#0a7abf",
                                            border: [true, true, true, true]
                                        }
                                    ]
                                    recordBody.push(recordHeading);
                                    prepareRecordInfo(body, record, recordDetails, function (recordInfo) {
                                        recordBody.push(recordInfo);
                                        recordBody.push(recordInfoBreak);
                                        prepareRecordData(widgetData, record, recordcount, function (recordData, recordTableWidget) {
                                            recordBody.push(recordData);
                                            var recordTable = {
                                                style: "recordTable",
                                                table: {
                                                    widths: '*',
                                                    body: recordBody,
                                                },
                                                layout: {
                                                    defaultBorder: false,
                                                }
                                            }
                                            commonLayout.push({ text: "", pageBreak: "before" });
                                            commonLayout.push(recordTable);
                                            if (recordTableWidget) {
                                                // console.log("table widget");
                                                commonLayout.push({ text: "", pageBreak: "before" });
                                                commonLayout.push(recordTableWidget);
                                            }
                                            nextrecord();
                                        })
                                    })
                                }, function (err) {
                                    prepareDocument(commonLayout, body, function (pdfStatus) {
                                        if (pdfStatus.status == 500) {
                                            callback({ message: "Pdf Generation Failed", status: 500 });
                                        } else {
                                            callback({ "filename": pdfStatus.filename, "status": 200 });
                                        }
                                    })
                                })
                            })
                        }
                    })
                }
            // })
            })
        }
    })
}

function getFormWidgets(body,callback){
    console.log("body",body);
    if(body.columns == "all"){
        forms.formfields(body.formid, function (widgetData) {
            callback(widgetData);
            console.log("widgetData",JSON.parse(JSON.stringify(widgetData)));
        })
    } else {
        var query = {
            formId : ObjectID(body.formid),
            $or : [
                {
                    id:{ $in:body.columns}
                },
                {
                    isUnderHeading:{ $in:body.columns}
                }
            ]
        }
        fielddetails.find(query,function(err,widgets){
            if(err){
                callback({ message: "Something went wrong", status: 500 });
            } else {
                callback(widgets);
            }
            console.log("widgets",JSON.parse(JSON.stringify(widgets)));
        })
    }
}

function getRecordsForGeneration(body, callback) {
    try {
        var collection = require("../Forms/dynamicforms/" + body.formid + ".js");
        var query;
        if (body.records == "All") {
            if (body.placeOfRecord == "Tasks") {
                query = {
                    status: body.status
                }
            } else if (body.placeOfRecord == "Forms") {
                query = {
                    submittedTime: {
                        $gte: new Date(fromDate).toISOString(),
                        $lte: new Date(new Date(toDate).setDate(new Date(toDate).getDate() + 1)).toISOString()
                    },
                    status: 1
                }
                if (user[0] != null) {
                    query["submittedBy"] = { $in: body.user };
                }
            }
        }
        else {
            var recordIds = body.records.map(function (a) { return ObjectID(a) });
            query = { _id: { $in: recordIds } }
        }
        collection.find(query, function (err, records) {
            if (err) {
                console.log("err",err);
                callback({ message: "Something went wrong", status: 500 });
            } else {
                callback(records);
            }
        })
    } catch (e) {
        console.log("e",e);
        callback({ message: "Something went wrong", status: 500 });
    }
}

function prepareFrontPage(body, recordDetails, recordsCount, callback) {
    var startPage = []
    var image = {
        image: orgDetails.staticPages[0].FieldonLogo,
        width: 250,
        heigth: 20,
        margin: [120, 100, 0, 0]
    }
    startPage.push(image);
    if (body.placeOfRecord == "Forms") {
        var formName = {
            text: recordDetails.formName,
            fontSize: 40,
            bold: true,
            alignment: "center",
            color: "black"
        }
        startPage.push(formName);
        if (body.records == "All") {
            var sDate = new Date(body.fromdate)
            var startDate = sDate.getDate() + "-" + (sDate.getMonth() + 1) + "-" + sDate.getFullYear();
            var eDate = new Date(body.todate);
            var endDate = eDate.getDate() + "-" + (eDate.getMonth() + 1) + "-" + eDate.getFullYear();
            var recordsData = {
                table: {
                    widths: [200, "*", 200],
                    body: [
                        [
                            {
                                text: "No of Records : " + recordsCount,
                                fontSize: 18,
                                alignment: "left"
                            },
                            {},
                            {
                                text: "Date : " + startDate + " to " + endDate,
                                fontSize: 18,
                                alignment: "right"
                            }
                        ]
                    ]
                },
                layout: {
                    defaultBorder: false,
                },
                margin: [0, 100, 0, 0]
            }
            startPage.push(recordsData);
            callback(startPage);
        } else {
            var recordsData = {
                table: {
                    widths: [200, "*", 200],
                    body: [
                        [
                            {
                                text: "No of Records : " + recordsCount,
                                fontSize: 18,
                                alignment: "left"
                            },
                            {},
                            {}
                        ]
                    ]
                },
                layout: {
                    defaultBorder: false,
                },
                margin: [0, 100, 0, 0]
            }
            startPage.push(recordsData);
            callback(startPage);
        }
    } else if (body.placeOfRecord == "Tasks") {
        var recordsData = {
            table: {
                widths: [200, "*", 200],
                body: [
                    [
                        {
                            text: "No of Records : " + recordsCount,
                            fontSize: 18,
                            alignment: "left"
                        },
                        {},
                        {}
                    ]
                ]
            },
            layout: {
                defaultBorder: false,
            },
            margin: [0, 100, 0, 0]
        }
        if (recordDetails.projectName) {
            var ProjectName = {
                text: recordDetails.projectName,
                fontSize: 40,
                bold: true,
                alignment: "center",
                color: "#000000"
            };
            startPage.push(ProjectName);
            var TaskName = {
                text: recordDetails.taskName,
                fontSize: 30,
                bold: true,
                alignment: "center",
                margin: [0, 10, 0, 0],
                color: "#1f1e1e"
            }
            startPage.push(TaskName);
            var AssignmentName = {
                text: body.assignmentName,
                fontSize: 25,
                bold: true,
                alignment: "center",
                margin: [0, 10, 0, 0],
                color: "#424040"
            }
            startPage.push(AssignmentName);
            startPage.push(recordsData);
            callback(startPage);
        } else {
            var TaskName = {
                text: recordDetails.taskName,
                fontSize: 40,
                bold: true,
                alignment: "center",
                color: "#000000"
            };
            startPage.push(TaskName);
            var AssignmentName = {
                text: body.assignmentName,
                fontSize: 30,
                bold: true,
                alignment: "center",
                margin: [0, 10, 0, 0],
                color: "#1f1e1e"
            }
            startPage.push(AssignmentName);
            startPage.push(recordsData);
            callback(startPage);
        }
    }
}

function prepareRecordInfo(body, record, recordDetails, callback) {
    var date = new Date(record._doc.submittedTime);
    var submittedTime = date.getDate() + "-" + (date.getMonth() + 1) + "-" + date.getFullYear();
    var recordInfo = [
        {
            columns: [
                {
                    style: "recordInfo",
                    table: {
                        alignment: "left",
                        widths: [100, 5, 290],
                        body: [
                            [
                                {
                                    text: "Submitted By",
                                    bold: true
                                },
                                ":",
                                {
                                    text: record._doc.submittedBy,
                                }
                            ],
                            [
                                {
                                    text: "Submitted on",
                                    bold: true
                                },
                                ":",
                                {
                                    text: submittedTime
                                }
                            ]
                        ]

                    },
                    layout: {
                        defaultBorder: false,
                    },
                    width: 400
                },
                {
                    text: "",
                    width: 20
                },
                {
                    image: orgDetails.staticPages[0].FormszLogo,
                    width: 50,
                    heigth: 90,
                    margin: [30, 5, 0, 0]
                }
            ],
            border: [true, false, true, false]
        }
    ]
    callback(recordInfo);
}

function getRecordsInfo(body, callback) {
    if (body.placeOfRecord == "Forms") {
        callback({ "formName": body.formName });
    } else if (body.placeOfRecord == "Tasks") {
        tasks.findById(ObjectID(body.taskid), { name: 1, projectID: 1, _id: 0 }, function (err, taskData) {
            if (err) {
                callback({ message: "Something went wrong", status: 500 });
            } else if (taskData.projectID == null) {
                // console.log("taskData",taskData);
                callback({ "taskName": taskData.name, "projectName": null })
            } else {
                projects.findById(ObjectID(taskData.projectID), { name: 1, _id: 0 }, function (err, projectData) {
                    if (err) {
                        callback({ message: "Something went wrong", status: 500 });
                    } else {
                        callback({ "taskName": taskData.name, "projectName": projectData.name });
                    }
                })
            }
        })
    }
}

function prepareRecordData(formWidgets, record, recordcount, callback) {
    // console.log("record", JSON.parse(JSON.stringify(record)));
    // console.log("formWidgets", JSON.parse(JSON.stringify(formWidgets)));
    var recordDataBody = [];
    var HeaderLabel;
    var HeaderTable;
    var HeaderBody;
    var Headers = [];
    var HeaderFields = {};
    var inHeader = false;
    var inTable = false;
    var tableWidgetIds = [];
    var tableWidgets = {};
    var widgetSeperation = [
        {
            text: "",
            colSpan: 5,
            margin: [0, 2, 0, 0]
        },
        {},
        {},
        {},
        {}
    ];
    var leftWidgetLayout;
    var rigthWidgetLayout;
    // recordDataBody.push([{text:"",colSpan:3,margin:[0,2,0,0],border:[false,true,false,false]},{},{}]);
    var widgetcount = 0;
    async.forEachSeries(formWidgets, function (widget, nextwidget) {
        // console.log("widgetcount", widgetcount);
        // console.log("widget",JSON.parse(JSON.stringify(widget)));
        // console.log("widget.type",widget.type);
        var widgetLayout;
        switch (widget[widgetProperties.type]) {
            case widgetTypes.textbox: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget);
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget()
                    }
                }
                break;
            }
            case widgetTypes.textarea: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.number: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.camera: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        imageLayout(widget, record, function (widgetLayout) {
                            if (widgetcount % 2 == 0) {
                                rigthWidgetLayout = widgetLayout
                                recordDataBody.push(widgetSeperation);
                                // recordDataBody.push(widgetLayout);
                                recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                            } else {
                                leftWidgetLayout = widgetLayout;
                            }
                            nextwidget();
                        })
                    }
                }
                break;
            }
            case widgetTypes.video: {
                nextwidget();
                break;
            }
            case widgetTypes.signature: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        imageLayout(widget, record, function (widgetLayout) {
                            if (widgetcount % 2 == 0) {
                                rigthWidgetLayout = widgetLayout;
                                recordDataBody.push(widgetSeperation);
                                // recordDataBody.push(widgetLayout);
                                recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                            } else {
                                leftWidgetLayout = widgetLayout;
                            }
                            nextwidget();
                        })
                    }
                }
                break;
            }
            case widgetTypes.rating: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.checkbox: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            row = leftWidgetLayout.concat([{}], rigthWidgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.radio: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.select: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            row = leftWidgetLayout.concat([{}], rigthWidgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.map: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.calendar: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = dateLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.calculation: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.barcode: {
                if (inTable) {
                    tableWidgets[widget[widgetProperties.underHeading]].fields.push(widget)
                    nextwidget();
                } else {
                    if (inHeader) {
                        // HeaderBody.push(widgetSeperation);
                        // HeaderBody.push(widgetLayout);
                        HeaderFields[widget[widgetProperties.underHeading]].push(widget);
                        nextwidget();
                    } else {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(widget, record);
                            recordDataBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            recordDataBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(widget, record);
                        }
                        nextwidget();
                    }
                }
                break;
            }
            case widgetTypes.header: {
                if (widget[widgetProperties.isTable]) {
                    inTable = true;
                    if(record[widget[widgetkeys.fielddetailKeys.id]]){
                        tableWidgetIds.push(widget[widgetProperties.id]);
                    }
                    tableWidgets[widget[widgetProperties.id]] = {};
                    tableWidgets[widget[widgetProperties.id]].fields = [];
                    tableWidgets[widget[widgetProperties.id]].values = [];
                    nextwidget();
                } else {
                    inHeader = true;
                    // HeaderLabel = prepareHeaderLabel(widget);
                    // recordDataBody.push(widgetSeperation);
                    // HeaderBody = [];
                    Headers.push(widget)
                    HeaderFields[widget[widgetProperties.id]] = [];
                    nextwidget();
                }
                break;
            }
            case widgetTypes.headerbreak: {
                if (inTable) {
                    inTable = false;
                    nextwidget();
                } else {
                    // HeaderBody.push(widgetSeperation);
                    inHeader = false;
                    // HeaderTable = prepareHeaderTable(HeaderLabel,HeaderBody);
                    // recordDataBody.push(HeaderTable);
                    nextwidget();
                    // console.log("HeaderTable",HeaderTable)
                }
                break;
            }
            default: {
                nextwidget();
                break;
            }
        }
        // nextwidget();
    }, function (err) {
        if (widgetcount % 2 == 1) {
            recordDataBody.push(widgetSeperation);
            recordDataBody.push(leftWidgetLayout.concat([{}], [{}, {}]));
        }
        // console.log("recordDataBody",recordDataBody);
        recordDataBody.push(widgetSeperation);
        // var recordTable = {
        //     style:"recordTable",
        //     table:{
        //         widths:[100,'*',10],
        //         body:recordDataBody,

        //     },
        //     layout: {
        //         defaultBorder: false
        //     },
        //     border:[true,false,true,true]
        // }


        // console.log("tableWidgetIds",JSON.parse(JSON.stringify(tableWidgetIds)));
        // console.log("recordTable",recordTable);
        // console.log("tableWidgets",JSON.parse(JSON.stringify(tableWidgets)));
        // callback([recordTable]);
        async.forEachSeries(Headers, function (header, nextheader) {
            console.log("header", header);
            console.log("header fields", HeaderFields[header[widgetProperties.id]]);
            HeaderBody = [];
            HeaderLabel = prepareHeaderLabel(header);
            widgetcount = 0;
            async.forEachSeries(HeaderFields[header[widgetProperties.id]], function (field, nextfield) {
                console.log("field", field);
                switch (field[widgetProperties.type]) {
                    case widgetTypes.textbox: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.textarea: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.number: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.camera: {
                        widgetcount++;
                        imageLayout(field, record, function (widgetLayout) {
                            if (widgetcount % 2 == 0) {
                                rigthWidgetLayout = widgetLayout;
                                HeaderBody.push(widgetSeperation);
                                // recordDataBody.push(widgetLayout);
                                HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                            } else {
                                leftWidgetLayout = widgetLayout;
                            }
                            nextfield();
                        });
                        break;
                    }
                    case widgetTypes.signature: {
                        widgetcount++;
                        imageLayout(field, record, function (widgetLayout) {
                            if (widgetcount % 2 == 0) {
                                rigthWidgetLayout = widgetLayout;
                                HeaderBody.push(widgetSeperation);
                                // recordDataBody.push(widgetLayout);
                                HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                            } else {
                                leftWidgetLayout = widgetLayout;
                            }
                            nextfield();
                        })
                        break;
                    }
                    case widgetTypes.video: {
                        nextfield();
                        break;
                    }
                    case widgetTypes.rating: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.checkbox: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.radio: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.select: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.map: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.calendar: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = dateLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.calculation: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    case widgetTypes.barcode: {
                        widgetcount++;
                        if (widgetcount % 2 == 0) {
                            rigthWidgetLayout = normalFieldLayout(field, record);
                            HeaderBody.push(widgetSeperation);
                            // recordDataBody.push(widgetLayout);
                            HeaderBody.push(leftWidgetLayout.concat([{}], rigthWidgetLayout));
                        } else {
                            leftWidgetLayout = normalFieldLayout(field, record);
                        }
                        nextfield();
                        break;
                    }
                    default: {
                        nextfield();
                        break;
                    }
                }
            }, function (err) {
                if (widgetcount % 2 == 1) {
                    HeaderBody.push(widgetSeperation);
                    HeaderBody.push(leftWidgetLayout.concat([{}], [{}, {}]));
                }
                HeaderBody.push(widgetSeperation);
                HeaderTable = prepareHeaderTable(HeaderLabel, HeaderBody);
                recordDataBody.push(HeaderTable);
                console.log("recordDataBody", recordDataBody);
                nextheader();
            })
        }, function (err) {
            recordDataBody.push(widgetSeperation);
            var recordTable = {
                style: "recordTable",
                table: {
                    widths: [100, 120, 15, 100, 120],
                    body: recordDataBody,

                },
                layout: {
                    defaultBorder: false
                },
                border: [true, false, true, true]
            }
            var tableWidgetData = [];
            if (tableWidgetIds.length) {
                async.forEachSeries(tableWidgetIds, function (tablewidget, nexttablewidget) {
                    // console.log("tablewidget",JSON.parse(JSON.stringify(tablewidget)));
                    // console.log("record",record._doc[tablewidget]);
                    getTableWidgetValues(record._doc[tablewidget], tableWidgets[tablewidget].fields, function (tablevalues) {
                        tableWidgets[tablewidget].values = tablevalues;
                        nexttablewidget();
                    })
                }, function (err) {
                    var tableWidgetBody = [];
                    // console.log("tableWidgets",JSON.parse(JSON.stringify(tableWidgets)));
                    var tablecount = 0;
                    async.forEachSeries(tableWidgetIds, function (tablewidgetId, nexttablewidget) {
                        tablecount++;
                        var body = [];
                        var tablerow = [];
                        async.forEachSeries(tableWidgets[tablewidgetId].fields, function (tablewidgetfield, nextfield) {
                            // console.log("tablewidgetfield",tablewidgetfield);
                            tablerow.push({ text: tablewidgetfield[widgetProperties.lableName], fillColor: "#1599ea", })
                            nextfield();
                        }, function (err) {
                            // console.log("tablerow",tablerow);
                            body.push(tablerow);
                            async.forEachSeries(tableWidgets[tablewidgetId].values, function (valuearray, nextarray) {
                                tablerow = [];
                                async.forEachSeries(valuearray, function (value, nextvalue) {
                                    tablerow.push({ text: value });
                                    nextvalue();
                                }, function (err) {
                                    body.push(tablerow);
                                    nextarray();
                                })
                            }, function (err) {
                                // console.log("body",body);
                                var table = {
                                    table: {
                                        widths: "*",
                                        body: body
                                    },
                                    margin: [5, 5, 5, 5],
                                    border: tablecount == tableWidgetIds.length ? [true, false, true, true] : [true, false, true, false]
                                }
                                // tableWidgetBody.push([table]);
                                tableWidgetBody.push(table);
                                nexttablewidget();
                            })
                        })
                    }, function (err) {
                        var heading = [
                            {
                                text: "Record " + recordcount + " Tables",
                                fillColor: "#0a7abf",
                                color: "white",
                                alignment: "center",
                                border: [true, true, true, true]
                            }
                        ]
                        var finalTable = {
                            style: "recordTable",
                            table: {
                                widths: "*",
                                body: [heading, tableWidgetBody]
                            },
                            layout: {
                                defaultBorder: false
                            }
                        }
                        // console.log("finalTable",finalTable);
                        callback([recordTable], finalTable);
                    })
                })
            } else {
                callback([recordTable]);
            }
        })
    })
}

function normalFieldLayout(widget, record) {
    // console.log("widget[widgetProperties.labl]",widget[widgetProperties.lableName]);
    // console.log("value",record[widget[widgetProperties.id]]);
    return [
        {
            text: widget[widgetProperties.lableName],
            color: "#000000",
            bold: true
        },
        {
            text: record._doc[widget[widgetProperties.id]],
            fillColor: "#e0dfdf",
            fontSize: 10
        }
    ]
}

function getImageFromGridfs(recordId, fieldId, callback) {
    gfs.findOne({
        // "metadata.recordId":"75bdc5ebce938bdc2ba5621d",
        // "metadata.fieldId":"Id_811897059",
        "metadata.recordId": ObjectID(recordId),
        "metadata.fieldId": fieldId,
    }, function (err, file) {
        if (err) {
            callback(orgDetails.staticPages[0].nopreview);
        } else if (!file) {
            callback(orgDetails.staticPages[0].nopreview);
        } else {
            var bufs = [];
            console.log("file", file);
            var readStream = gfs.createReadStream({ _id: file._id });
            readStream.on('open', function () {
                console.log('Starting download...');
            });
            readStream.on('data', function (chunk) {
                bufs.push(chunk);
                console.log('Loading...');
            });
            readStream.on('end', function () {
                console.log('ready to play');
                const fbuf = Buffer.concat(bufs);
                const base64 = "data:image/jpeg;base64," + fbuf.toString('base64');
                callback(base64)
                // console.log(base64);
            });
            readStream.on('error', function (err) {
                console.log('There was an error with the download' + err);
                callback(orgDetails.staticPages[0].nopreview);
            });
        }
    })
}

function imageLayout(widget, record, callback) {
    getImageFromGridfs(record._doc._id, widget[widgetProperties.id], function (imagedata) {
        callback([
            {
                text: widget[widgetProperties.lableName],
                color: "#000000",
                bold: true
            },
            {
                image: imagedata,
                width: 100,
                height: 100,
                fillColor: "#e0dfdf"
            }
        ])
    })
}

function dateLayout(widget, record) {
    var date = new Date(record._doc[widget[widgetProperties.id]]);
    return [
        {
            text: widget[widgetProperties.lableName],
            color: "#000000",
            bold: true
        },
        {
            text: date.getDate() + "-" + (date.getMonth() + 1) + "-" + date.getFullYear(),
            fillColor: "#e0dfdf",
            fontSize: 10
        }
    ]
}

function prepareHeaderLabel(widget) {
    return [
        {
            text: widget[widgetProperties.lableName],
            border: [true, true, true, true],
            fillColor: "#afcaf3",
            margin: [10, 0, 0, 0]
        }
    ]
}

function prepareHeaderTable(HeaderLabel, HeaderBody) {
    return [
        {
            colSpan: 5,
            style: "recordTable",
            table: {
                widths: "*",
                body: [
                    HeaderLabel,
                    [
                        {
                            style: "recordTable",
                            table: {
                                widths: [100, 110, 10, 100, 110],
                                body: HeaderBody
                            },
                            layout: { defaultBorder: false },
                            border: [true, false, true, true]
                        }
                    ]
                ]
            },
            layout: { defaultBorder: false },
            margin: [0, 0, 0, 0]
        },
        {},
        {},
        {},
        {}
    ]
}

function getTableWidgetValues(record, fields, callback) {
    var valuesArray = [];
    // console.log("record",record);
    // console.log("fields",fields);
    async.forEachSeries(fields, function (field, nextfield) {
        var values = record.map(function (a) {
            return a[field[widgetProperties.id]];
        })
        // console.log("values",values);
        valuesArray.push(values);
        nextfield();
    }, function (err) {
        // console.log("valuesArray",valuesArray);
        callback(valuesArray);
    })
}

function prepareDocument(pdfData, body, callback) {
    // var fileName = constants.FILE_DOWNLOADS_LOCATION+(body.formName+Date.now())+'.pdf'
    var fileName;
    if (body.placeOfRecord == "Forms") {
        fileName = (body.formName + Date.now()) + '.pdf'
    } else if (body.placeOfRecord == "Tasks") {
        fileName = (body.assignmentName + Date.now()) + '.pdf'
    }
    var finalLayout = {
        pageMargins: [40, 50, 40, 50],
        info: pdfinfo,
        content: pdfData,
        styles: styles
    };
    // console.log("finalLayout",finalLayout);
    var pdfDoc = printer.createPdfKitDocument(finalLayout);
    pdfDoc.pipe(
        // fs.createWriteStream('docs/'+(body.formName+Date.now())+'.pdf').on("error", (err) => {
        fs.createWriteStream(constants.FILE_DOWNLOADS_LOCATION + fileName).on("error", (err) => {
            //   errorCallback(err.message);
            callback({ message: "error in creating pdf", status: 500 });
            // console.log("err",err);
        })
    );

    pdfDoc.on('end', () => {
        // callback({"message":"PDF successfully created and stored","status":200});
        // console.log("PDF successfully created and stored");
        var stat = fs.statSync(constants.FILE_DOWNLOADS_LOCATION + fileName);
        var filesize = stat.size / 1024 / 1024;

        var myObj = {
            fileName: fileName,
            size: filesize,
            userId: body.username,
            type: "pdf",
            formName: body.formName,
            placeOfRecord: body.placeOfRecord,
            typeOfRecord: body.typeOfRecord,
            fromDate: body.fromdate,
            toDate: body.todate,
            users: body.user
        };
        exportFile.create(myObj, function (err) {
            if (err) {
                callback({ "message": "Pdf generation Failed", "status": 500 })
            } else {
                callback({ "filename": fileName, "status": 200 });
            }
        })
    });

    pdfDoc.end();
}

module.exports = {
    generate: generate
}
// })