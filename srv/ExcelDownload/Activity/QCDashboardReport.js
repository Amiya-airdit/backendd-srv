var commonFunc = require('../MainFiles/form');
var approvals = require('../Approvals/approvals');
var async = require('async');
var firstRow = 2;
var firstColumn = 2;

function generateReport(workbook,data, projectDetails, callback) {
    projectDetails["_id"]=projectDetails._id.toString()
    approvals.getDashboardInfo({projectId:projectDetails._id,projectType:projectDetails.equipmentType},function(dashboardInfo) {
        if(dashboardInfo.status==commonFunc.statusCodes.mongoErrorStatusCode) {
            callback(dashboardInfo);
        } else {
            var innerBorder = 'thin';
            let dashboardData = dashboardInfo.data;
            var outerBorder = 'medium';
            var rowCount = firstRow;
            var colCount = firstColumn;
            var columnWidths = {
                sno : 15,
                type : 30,
                totalCount : 20,
                approved : 20,
                revalidated : 20,
                rejected : 20,
                pending : 20,
            }
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
            var sheet = workbook.createSheet(commonFunc.QCDashboardLabels.sheetName, 8+firstColumn, dashboardData.length+7+firstRow);

            sheet.set(colCount,rowCount,'');
            sheet.border(colCount,rowCount,{left:outerBorder,top:outerBorder,right:innerBorder,bottom:innerBorder});
            colCount++
            sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount, rowCount, commonFunc.QCDashboardLabels.heading);
            sheet.align(colCount, rowCount, 'center');
            sheet.valign(colCount, rowCount, 'center');
            sheet.border(colCount,rowCount,{left:innerBorder,top:outerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+3;i++) {
              sheet.border(i,rowCount,{top:outerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+4,rowCount,{top:outerBorder,right:innerBorder,bottom:innerBorder});
            sheet.height(rowCount, 60);
            colCount = colCount + 5;
            sheet.set(colCount,rowCount,'');
            sheet.border(colCount,rowCount,{left:innerBorder,top:outerBorder,right:outerBorder,bottom:innerBorder});

            rowCount++;
            colCount = firstColumn;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
            sheet.font(colCount, rowCount, {bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.QCDashboardLabels.projectName);
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
            sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+2;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
            sheet.set(colCount,rowCount,projectDetails.name);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+3;i++) {
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

            rowCount++;
            colCount = firstColumn;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
            sheet.font(colCount, rowCount, {bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.QCDashboardLabels.date);
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
            sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+2;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
            sheet.set(colCount,rowCount,date);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+3;i++) {
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});
            
            rowCount++;
            colCount = firstColumn;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
            sheet.set(colCount,rowCount,'');
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+5;i++) {
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+6,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

            rowCount++;
            colCount = firstColumn;
            sheet.font(colCount, rowCount, {bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.QCDashboardLabels.sno);
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            sheet.width(colCount,columnWidths.sno);
            sheet.align(colCount,rowCount,'center');
            colCount++;
            sheet.font(colCount, rowCount, {bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.QCDashboardLabels.type);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            sheet.width(colCount,columnWidths.type);
            sheet.align(colCount,rowCount,'center');
            colCount++;
            sheet.font(colCount, rowCount, {bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.QCDashboardLabels.totalCount);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            sheet.width(colCount,columnWidths.totalCount);
            sheet.align(colCount,rowCount,'center');
            colCount++;
            sheet.font(colCount, rowCount, {bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.QCDashboardLabels.approved);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            sheet.width(colCount,columnWidths.approved);
            sheet.align(colCount,rowCount,'center');
            colCount++;
            sheet.font(colCount, rowCount, {bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.QCDashboardLabels.revalidated);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            sheet.width(colCount,columnWidths.revalidated);
            sheet.align(colCount,rowCount,'center');
            colCount++;
            sheet.font(colCount, rowCount, {bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.QCDashboardLabels.rejected);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            sheet.width(colCount,columnWidths.rejected);
            sheet.align(colCount,rowCount,'center');
            colCount++;
            sheet.font(colCount, rowCount, {bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.QCDashboardLabels.pending);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});
            sheet.width(colCount,columnWidths.pending);
            sheet.align(colCount,rowCount,'center');

            let count = 0;
            async.forEachSeries(dashboardData, function(formQCData, nextForm) {
                count++;
                rowCount++;
                colCount = firstColumn;
                sheet.set(colCount,rowCount,count);
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                sheet.align(colCount,rowCount,'center');
                colCount++;
                sheet.set(colCount,rowCount,formQCData.formName);
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                sheet.wrap(colCount,rowCount,'true');
                sheet.align(colCount,rowCount,'center');
                colCount++;
                sheet.set(colCount,rowCount,formQCData['TOTAL COUNT'][0]?formQCData['TOTAL COUNT'][0]:0);
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                sheet.align(colCount,rowCount,'center');
                colCount++;
                sheet.set(colCount,rowCount,formQCData['APPROVED'][0]?formQCData['APPROVED'][0]:0);
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                sheet.align(colCount,rowCount,'center');
                colCount++;
                sheet.set(colCount,rowCount,formQCData['REVALIDATED'][0]?formQCData['REVALIDATED'][0]:0);
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                sheet.align(colCount,rowCount,'center');
                colCount++;
                sheet.set(colCount,rowCount,formQCData['REJECTED'][0]?formQCData['REJECTED'][0]:0);
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                sheet.align(colCount,rowCount,'center');
                colCount++;
                sheet.set(colCount,rowCount,formQCData['PENDING'][0]?formQCData['PENDING'][0]:0);
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});
                sheet.align(colCount,rowCount,'center');
                nextForm();
            }, function(err) {
                colCount = firstColumn;
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:outerBorder})
                for(var i=colCount+1;i<=colCount+5;i++) {
                    sheet.border(i,rowCount,{right:innerBorder,top:innerBorder,left:innerBorder,bottom:outerBorder});
                }
                sheet.border(colCount+6,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:outerBorder});

                callback(workbook);
            })
        }
    })
}

module.exports = {
    generateReport: generateReport
}