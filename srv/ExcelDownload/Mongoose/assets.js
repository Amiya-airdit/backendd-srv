var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate');
var ObjectId = mongoose.Schema.ObjectId;
var assetSchema = new mongoose.Schema({
    projectId: { type: ObjectId,default:null},
    formId: { type: ObjectId,default:null},
    formName: {type: String,default:null},
    // sequence: { type: Number,default:1},
    sequence: { type: Number,default:null},
    feature: {type: Object,default:null},
    displayName:{type:String,default:null},
    recordId:{type:String,default:null},
    workunitId:{type:ObjectId,default:null},
    properties :{type:Object,default:null},
    submittedBy : {type:String,default:null},
    isDeleted:{type:Boolean,default:false},
    applicationType: {type:String,default:null},


});
// assetSchema.index({ sequence: 1 , projectID: 1}, { unique: true });
assetSchema.plugin(mongoosePaginate);
module.exports = mongoose.model('asset', assetSchema);
