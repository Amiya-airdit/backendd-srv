var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate');
var ObjectId = mongoose.Schema.ObjectId;

var AssetView = new mongoose.Schema({
	projectId: { type: ObjectId,default:null},
    formId: { type: ObjectId,default:null},
    sequence: { type: Number,default:1},
    feature: {type: Object,default:null}
});
AssetView.plugin(mongoosePaginate);
module.exports = mongoose.model('assetview', AssetView);

