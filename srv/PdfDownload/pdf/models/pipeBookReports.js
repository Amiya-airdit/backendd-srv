var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate');
var pipeBookReports = new mongoose.Schema({ any: mongoose.Schema.Types.Mixed },{strict:false});
pipeBookReports.plugin(mongoosePaginate);
module.exports = mongoose.model('pipeBookReports', pipeBookReports);
