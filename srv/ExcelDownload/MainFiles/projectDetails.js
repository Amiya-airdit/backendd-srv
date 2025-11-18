const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');

// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

async function getProjectDetails(data, callback) {
    try {
        await client.connect();
        const projectData = await client.db("AGPTRIAL").collection('Projects').findOne({ name: data.projectName });
        // console.log(JSON.parse(projectData));
        if (projectData) {
            if (projectData.departmentName) {
                const departmentData = await client.db("AGPTRIAL").collection('departments').findOne({ name: projectData.departmentName });
                
                if (departmentData) {
                    if (projectData.clientno) {
                        getClientShortName(projectData, async function (err, shortName) {
                            if (!err) {
                                projectData['GA'] = departmentData.name;
                                projectData['shortname'] = shortName;
                                callback(projectData);
                            } else {
                                callback(projectData);
                            }
                        });
                    } else {
                        projectData['GA'] = departmentData.name;
                        callback(projectData);
                    }
                } else {
                    callback(projectData);
                }
            } else {
                callback(projectData);
            }
        } else {
            callback(new Error('Project not found'));
        }
    } catch (err) {
        callback(err);
    }
}

async function getClientShortName(projectData, callback) {
    try {
        await client.connect();
        const clientId = projectData.clientno[0]._id.toString();
        const vendorData = await client.db("AGPTRIAL").collection('Vendors').findOne({ _id: ObjectId.createFromHexString(clientId) });

        if (vendorData) {
            callback(null, vendorData.shortname);
        } else {
            callback(new Error('Vendor not found'), " ");
        }
    } catch (err) {
        callback(err, " ");
    } 
}

module.exports = {
    getProjectDetails,
    getClientShortName
};
