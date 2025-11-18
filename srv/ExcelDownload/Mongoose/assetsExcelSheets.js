var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate');
var ObjectId = mongoose.Schema.ObjectId;


var assetsExcelSheets = new mongoose.Schema({

    "filename" : {type:String,default:null},
    "contentType" : {type:String,default:null},
    "assetType":{type:String,default:null},
    fileId :{type:ObjectId}
});
// assetSchema.index({ sequence: 1 , projectID: 1}, { unique: true });
assetsExcelSheets.plugin(mongoosePaginate);

module.exports = mongoose.model('assetsExcelSheets', assetsExcelSheets);