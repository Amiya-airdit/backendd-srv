var excelConstants = require('../MainFiles/excelConstants');
var commonFunc = require('../MainFiles/form');
var async = require('async');
var firstColumn = 2;
var firstRow =2;

function generateReport(workbook,data, projectDetails, callback) {
    console.log("ddddd");
    excelConstants.fetchMDPEProgressData(data, function(records) {
        console.log("hhhhh");
        if(records?.progressRecords?.length) {
            data['reportName'] = commonFunc.reportNames.mdpeDPR;
            excelConstants.fetchReportNumber(data, function(reportNo) {
                var progressRecords = records.progressRecords;
                var dailyComments = records.dailyCommentsrecords;
                var today = new Date();
                today = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
                var progressDate = data.fromdate?new Date(data.fromdate):new Date(data.date);
                progressDate = progressDate.getDate()+'-'+(progressDate.getMonth()+1)+'-'+progressDate.getFullYear();
                var sheet = workbook.createSheet(commonFunc.dailyProgressLabels.sheetName, 12+firstColumn, 100+firstRow);

                var pipeRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.PipeMDPE.formId)];
                var elbowRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.ElbowMDPE.formId)];
                var reducerRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.ReducerMDPE.formId)];
                var couplerRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.CouplerMDPE.formId)];
                var teeRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.TeeMDPE.formId)];
                var saddleRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.SaddleMDPE.formId)];
                var capRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.EndCap.formId)];
                var transitionFittingRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.TransitionFittingMDPE.formId)];
                var valveRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.PEValveMDPE.formId)];
                var serviceRegulatorRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.ServiceRegulatorMDPE.formId)];
                var MRSRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.MRSMDPE.formId)];
                var DRSRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.DRSMDPE.formId)];
                var markerRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.MarkerMDPE.formId)];
                var commercialMetersRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.CommercialMetersMDPE.formId)];
                var columnWidths = {
                    firstColumn : 17,
                    secondColumn : 25,
                    thirdColumn : 20,
                    fourthColumn : 20,
                    fifthColumn : 20,
                    sixthColumn : 20,
                    seventhColumn : 20,
                    eigthColumn : 20
                }
                var innerBorder = 'thin';
                var outerBorder = 'medium';
                var colCount = firstColumn;
                var rowCount = firstRow;
                sheet.width(colCount++,columnWidths.firstColumn);
                sheet.width(colCount++,columnWidths.secondColumn);
                sheet.width(colCount++,columnWidths.thirdColumn);
                sheet.width(colCount++,columnWidths.fourthColumn);
                sheet.width(colCount++,columnWidths.fifthColumn);
                sheet.width(colCount++,columnWidths.sixthColumn);
                sheet.width(colCount++,columnWidths.seventhColumn);
                sheet.width(colCount++,columnWidths.eigthColumn);

                colCount = firstColumn;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
                sheet.set(colCount, rowCount, '');
                sheet.border(colCount,rowCount,{left:outerBorder,top:outerBorder,bottom:innerBorder});
                sheet.border(colCount+1,rowCount,{top:outerBorder,right:innerBorder,bottom:innerBorder});
                colCount = colCount+2;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                sheet.wrap(colCount,rowCount,'true');
                sheet.font(colCount, rowCount, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
                sheet.set(colCount, rowCount, projectDetails.name +" " + commonFunc.dailyProgressLabels.heading);
                sheet.align(colCount, rowCount, 'center');
                sheet.valign(colCount, rowCount, 'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:outerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+2;i++) {
                sheet.border(i,rowCount,{top:outerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+3,rowCount,{top:outerBorder,right:innerBorder,bottom:innerBorder});
                sheet.height(rowCount, 60);
                colCount = colCount + 4;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
                sheet.set(colCount,rowCount,'');
                sheet.border(colCount,rowCount,{left:innerBorder,top:outerBorder,bottom:innerBorder});
                sheet.border(colCount+1,rowCount,{top:outerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.client);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                sheet.set(colCount,rowCount,projectDetails.clientno[0]?projectDetails.clientno[0].name:"");
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+2;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+3,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount = colCount + 4;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.DPRDate);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
                sheet.set(colCount,rowCount,progressDate);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                sheet.border(colCount+1,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.pmc);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                sheet.set(colCount,rowCount,projectDetails.pmcno[0]?projectDetails.pmcno[0].name:"");
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+2;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+3,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount = colCount + 4;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.reportGeneratedDate);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
                sheet.set(colCount,rowCount,today);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                sheet.border(colCount+1,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.contractor);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                sheet.set(colCount,rowCount,projectDetails.contractorno[0]?projectDetails.contractorno[0].name:"");
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+2;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+3,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount = colCount + 4;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.dprReportno);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
                sheet.set(colCount,rowCount,reportNo);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                sheet.border(colCount+1,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+7,row:rowCount});
                sheet.set(colCount,rowCount,"");
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+6;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+7,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.sno);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.activityDescription);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.uom);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.scope);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.previous);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.today);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.cummulative);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.remarks);
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"1");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.pipe);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.meters);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,projectDetails.projectlength*1000);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,pipeRecord?pipeRecord.Pre.toFixed(2):0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,pipeRecord?pipeRecord.Today.toFixed(2):0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,pipeRecord?pipeRecord.Cumulative.toFixed(2):0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"2");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.elbow);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,elbowRecord?elbowRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,elbowRecord?elbowRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,elbowRecord?elbowRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"3");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.reducer);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,reducerRecord?reducerRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,reducerRecord?reducerRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,reducerRecord?reducerRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"4");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.coupler);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,couplerRecord?couplerRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,couplerRecord?couplerRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,couplerRecord?couplerRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"5");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.tee);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,teeRecord?teeRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,teeRecord?teeRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,teeRecord?teeRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"6");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.saddle);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,saddleRecord?saddleRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,saddleRecord?saddleRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,saddleRecord?saddleRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"7");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.cap);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,capRecord?capRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,capRecord?capRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,capRecord?capRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"8");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.transitionFitting);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,transitionFittingRecord?transitionFittingRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,transitionFittingRecord?transitionFittingRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,transitionFittingRecord?transitionFittingRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"9");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.valve);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,valveRecord?valveRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,valveRecord?valveRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,valveRecord?valveRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"10");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.serviceRegulator);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,serviceRegulatorRecord?serviceRegulatorRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,serviceRegulatorRecord?serviceRegulatorRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,serviceRegulatorRecord?serviceRegulatorRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"11");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.mrs);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,MRSRecord?MRSRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,MRSRecord?MRSRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,MRSRecord?MRSRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"12");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.drs);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,DRSRecord?DRSRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,DRSRecord?DRSRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,DRSRecord?DRSRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"13");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.marker);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,markerRecord?markerRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,markerRecord?markerRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,markerRecord?markerRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"14");
                sheet.align(colCount,rowCount,'center');
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.commercialMeters);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.numbers);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commercialMetersRecord?commercialMetersRecord.Pre:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commercialMetersRecord?commercialMetersRecord.Today:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commercialMetersRecord?commercialMetersRecord.Cumulative:0);
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+7,row:rowCount});
                sheet.set(colCount,rowCount,"");
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+6;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+7,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+7,row:rowCount});
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.constraintsList);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+6;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+7,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.sno);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.constraintDescription);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+2;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+3,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount = colCount+4;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.responsibility);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.wrap(colCount,rowCount,'true');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.constraintOpenDate);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.wrap(colCount,rowCount,'true');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.constraintClosingDate);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.wrap(colCount,rowCount,'true');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                sheet.set(colCount,rowCount,"");
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+2;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+3,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount = colCount+4;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,"");
                sheet.align(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+7,row:rowCount});
                sheet.set(colCount,rowCount,"");
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+6;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+7,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+7,row:rowCount});
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.notesLog);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+6;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+7,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                colCount = firstColumn;
                rowCount++;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.sno);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.notesDescription);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+4;i++) {
                    sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+5,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount = colCount+6;
                sheet.set(colCount,rowCount,commonFunc.dailyProgressLabels.noteRecordDate);
                sheet.font(colCount,rowCount,{bold:'true'});
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.wrap(colCount,rowCount,'true');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});

                if(dailyComments.length) {
                    let count=0;
                    async.forEachSeries(dailyComments,function(comments,nextComments) {
                        colCount = firstColumn;
                        rowCount++;
                        sheet.set(colCount,rowCount,++count);
                        sheet.align(colCount,rowCount,'center');
                        sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                        colCount++;
                        sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                        sheet.wrap(colCount,rowCount,'true');
                        sheet.set(colCount,rowCount,comments._doc[commonFunc.dailyCommentsMDPEWidgets.comments]);
                        sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                        for(var i=colCount+1;i<=colCount+4;i++) {
                            sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                        }
                        sheet.border(colCount+5,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                        let recordDate = comments._doc[commonFunc.dailyCommentsMDPEWidgets.date]?new Date(comments._doc[commonFunc.dailyCommentsMDPEWidgets.date]):"";
                        let redableDate = recordDate?(recordDate.getDate() + '-' + (recordDate.getMonth() + 1) + '-' + recordDate.getFullYear()):"";
                        colCount = colCount+6;
                        sheet.set(colCount,rowCount,redableDate);
                        sheet.align(colCount,rowCount,'center');
                        sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});
                        nextComments();
                    },function(err) {
                        colCount = firstColumn;
                        sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:outerBorder});
                        colCount++;
                        sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:outerBorder});
                        for(var i=colCount+1;i<=colCount+4;i++) {
                            sheet.border(i,rowCount,{top:innerBorder,bottom:outerBorder});
                        }
                        sheet.border(colCount+5,rowCount,{top:innerBorder,right:innerBorder,bottom:outerBorder});
                        colCount = colCount+6;
                        sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:outerBorder});
                        // excelConstants.saveReportNumber(data, function() {
                            callback(workbook);
                        // })
                    })
                } else {
                    colCount = firstColumn;
                    rowCount++;
                    sheet.set(colCount,rowCount,"");
                    sheet.align(colCount,rowCount,'center');
                    sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:outerBorder});
                    colCount++;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                    sheet.set(colCount,rowCount,"");
                    sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:outerBorder});
                    for(var i=colCount+1;i<=colCount+4;i++) {
                        sheet.border(i,rowCount,{top:innerBorder,bottom:outerBorder});
                    }
                    sheet.border(colCount+5,rowCount,{top:innerBorder,right:innerBorder,bottom:outerBorder});
                    colCount = colCount+6;
                    sheet.set(colCount,rowCount,"");
                    sheet.align(colCount,rowCount,'center');
                    sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:outerBorder});
                    // excelConstants.saveReportNumber(data, function() {
                        callback(workbook);
                    // })
                }
            })
        } else if(data.type=="mail" || data.type=="download") {
            callback({message:commonFunc.messages.noDataFound,status:commonFunc.statusCodes.noDataStatusCode});
        } else {
            callback(workbook);
        }
    })
}

module.exports = {
    generateReport : generateReport
}