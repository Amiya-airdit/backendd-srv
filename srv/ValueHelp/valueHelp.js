


async function UserName(req, userType, callback) {
    try {
        const usermail = req?.user?.id || req?.user?.attr?.email;
        console.log(usermail);

        const users = await client.db("AGPTRIAL").collection("Users")
            .findOne({ isDeleted: false, username: usermail }, { projection: { _id: 0, name: 1, departments: 1 } });


        const deptName = users.departments[0]?.name || users.departments.name || null;
        var query1;
        if(deptName===null){
           query1= {}
        }else{
            query1= {'departments.name': deptName}
        }
        let query;
        await searchandFiterQuery(req, function (response) {
            query = response;
        });

        let storeUsers;
        if (req._queryOptions && req._queryOptions.$skip && req._queryOptions.$top) {
            let skip = parseInt(req._queryOptions.$skip, 10);
            let top = parseInt(req._queryOptions.$top, 10);

            storeUsers = await client.db("AGPTRIAL").collection("Users")
                .find({ type: userType, isDeleted: false, ...query1, ...query })
                .sort({ createdDateTime: -1 })
                .skip(skip)
                .limit(top)
                .toArray();
        } else {
            storeUsers = await client.db("AGPTRIAL").collection("Users")
                .find({ type: userType, isDeleted: false, ...query1, ...query }, { projection: { _id: 0, name: 1 } })
                .sort({ createdDateTime: -1 })
                .toArray();
        }

        callback(storeUsers);
    } catch (error) {
        console.error("Error fetching store users:", error.message);
        req.error(500, "Error fetching store users:");
    }
}

async function DepartmentValueHelp(req, callback) {
    try {
        const usermail = req?.user?.id || req?.user?.attr?.email;
        console.log(usermail);

        const users = await client.db("AGPTRIAL").collection("Users")
            .findOne({ isDeleted: false, username: usermail }, { projection: { _id: 0, name: 1, departments: 1 } });
        const deptName = users.departments[0]?.name || users.departments.name || null;
        let dept
        if (deptName === null) {
            dept = {isDeleted: false}
        } else {
            dept = { isDeleted: false,name: deptName }
        }

        let query;
        await searchandFiterQuery(req, function (response) {
            query = response;
        });

        let departments;
        query = sanitizeMongoQuery(query);
        if (req._queryOptions && req._queryOptions.$skip && req._queryOptions.$top) {
            let skip = parseInt(req._queryOptions.$skip, 10);
            let top = parseInt(req._queryOptions.$top, 10);
            delete dept['isDeleted'];
            const query1={ ...dept, ...query }
            departments = await client.db("AGPTRIAL").collection("departments")
                .find(query1)
                .sort({ createdDateTime: -1 })
                .skip(skip)
                .limit(top)
                .toArray();
                console.log(query1);
        } else {
            delete dept['isDeleted'];
            const query1={ ...dept, ...query }
            departments = await client.db("AGPTRIAL").collection("departments")
                .find(query1, { projection: { _id: 0, name: 1, postalcode: 1 } })
                .sort({ createdDateTime: -1 })
                .toArray();
        }
        
        callback(departments);
    } catch (error) {
        console.error("Error fetching store users:", error.message);
        req.error(500, "Error fetching store users:");
    }
}

function sanitizeMongoQuery(query) {
    if (query.$and && Array.isArray(query.$and) && query.$and.length === 0) {
        delete query.$and;
    }
    if (query.$or && Array.isArray(query.$or) && query.$or.length === 0) {
        delete query.$or;
    }
    if (query.$nor && Array.isArray(query.$nor) && query.$nor.length === 0) {
        delete query.$nor;
    }
    return query;
}


async function searchandFiterQuery(req, callback) {
    var query;
    if (req._queryOptions && req._queryOptions.$search) {
        console.log("coming");
        const columns = req.query.SELECT?.columns || [];
        const searchTerm = JSON.parse(req._queryOptions.$search) || '';
        // const searchTerm = req._queryOptions.search || '';
        const searchableFields = columns.map(col => col.ref ? col.ref[0] : col);
        // const defaultFields = ['name'];
        // defaultFields.forEach(field => {
        //   if (!searchableFields.includes(field)) {
        //     searchableFields.push(field);
        //   }
        // });
        const searchConditions = searchableFields.map(field => {
            return { [field]: { $regex: searchTerm, $options: 'i' } };
        });
        query = {
            isDeleted: false,
            $or: searchConditions
        };
    }
    else {
        query = { isDeleted: false }
    }

    if (req.query.SELECT.where) {
        const whereClause = req.query.SELECT.where;
        for (let i = 0; i < whereClause.length; i++) {
          if (whereClause[i].ref) {
            const field = whereClause[i].ref[0];
            const operator = whereClause[i + 1];
            const value = whereClause[i + 2].val;
            if (operator === "=") {
              query[field] = value;
            }
            i += 2;
          }
        }
      }

    callback(query);
}

async function searchQuery(req, callback) {
    var query;
    if (req._queryOptions && req._queryOptions.$search) {
        console.log("coming");
        const columns = req.query.SELECT?.columns || [];
        const searchTerm = JSON.parse(req._queryOptions.$search) || '';
        // const searchTerm = req._queryOptions.search || '';
        const searchableFields = columns.map(col => col.ref ? col.ref[0] : col);
        const searchConditions = searchableFields.map(field => {
            return { [field]: { $regex: searchTerm, $options: 'i' } };
        });
        query = {
            isDeleted: false,
            $or: searchConditions
        };
    }
    else {
        query = { isDeleted: false }
    }

    callback(query);
}
module.exports = {
    UserName: UserName,
    DepartmentValueHelp: DepartmentValueHelp,
    searchQuery:searchQuery
}