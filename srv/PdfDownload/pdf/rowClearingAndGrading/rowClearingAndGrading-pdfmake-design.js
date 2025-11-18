// playground requires you to assign document definition to a variable called dd

var dd = {
    pageMargins: [25, 30, 25, 30],
    pageOrientation: "landscape",
    pageSize:'A2',
    info : {
        title:'AG&P',
        author: 'Gourishankar',
        subject: 'Reports',
        keywords:'AG&P'
    },
	content: [
	    
	  
	    {
	        style:"rowClearingReport",
	        table:{
	           widths:"*",
	            body:[
	                [
	                    {
	                        // image:"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/4RD0RXhpZgAATU0AKgAAAAgABAE7AAIAAAAOAAAISodpAAQAAAABAAAIWJydAAEAAAAcAAAQ0OocAAcAAAgMAAAAPgAAAAAc6gAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFNBTkpFRVYgS1VNQVIAAAWQAwACAAAAFAAAEKaQBAACAAAAFAAAELqSkQACAAAAAzUyAACSkgACAAAAAzUyAADqHAAHAAAIDAAACJoAAAAAHOoAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAyMDE5OjA3OjA4IDE4OjMzOjMxADIwMTk6MDc6MDggMTg6MzM6MzEAAABTAEEATgBKAEUARQBWACAASwBVAE0AQQBSAAAA/+ELIGh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8APD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4NCjx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iPjxyZGY6UkRGIHhtbG5zOnJkZj0iaHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyI+PHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9InV1aWQ6ZmFmNWJkZDUtYmEzZC0xMWRhLWFkMzEtZDMzZDc1MTgyZjFiIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iLz48cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0idXVpZDpmYWY1YmRkNS1iYTNkLTExZGEtYWQzMS1kMzNkNzUxODJmMWIiIHhtbG5zOnhtcD0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wLyI+PHhtcDpDcmVhdGVEYXRlPjIwMTktMDctMDhUMTg6MzM6MzEuNTIwPC94bXA6Q3JlYXRlRGF0ZT48L3JkZjpEZXNjcmlwdGlvbj48cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0idXVpZDpmYWY1YmRkNS1iYTNkLTExZGEtYWQzMS1kMzNkNzUxODJmMWIiIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyI+PGRjOmNyZWF0b3I+PHJkZjpTZXEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj48cmRmOmxpPlNBTkpFRVYgS1VNQVI8L3JkZjpsaT48L3JkZjpTZXE+DQoJCQk8L2RjOmNyZWF0b3I+PC9yZGY6RGVzY3JpcHRpb24+PC9yZGY6UkRGPjwveDp4bXBtZXRhPg0KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8P3hwYWNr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",
	                        // alignment:'center',
							// margin:[0,10,0,10],
							image:'data:image/png;base64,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',
							alignment:'center',
							margin:[0,10,0,10],
							fit: [120, 120],
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"ROW CLEARING AND GRADING REPORT",
	                        fontSize:20,
	                        bold:true,
	                        colSpan:7,
	                        alignment:'center',
	                        margin:[0,40,0,0],
	                       
	                       	border:[true,true,true,true],
	                       	id:"Record1"
	                    },
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {
	                        image:"data:image/jpeg;base64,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",
	                        alignment:'center',
	                        margin:[0,10,0,10],
	                        border:[true,true,true,true]
	                    }
	                ],
	                [
	                    {
	                        text:"Project",
	                        bold:true,
	                        border:[true,false,false,false],
	                        colSpan:2
	                    },
	                    {},
	                    {
	                        text:": ",
	                        colSpan:3,
	                        border:[false,false,false,false]
	                    },
	                    {},
	                    {},
	                   
	                    
	                    {
	                        text:"Report No.",
	                        bold:true,
	                        border:[false,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,false],
	                        colSpan:3
	                    },
	                    {},
	                    {}
	                ],
	                [
	                    {
	                        text:"TPIA Contractor",
	                        bold:true,
	                        border:[true,false,false,false],
	                        colSpan:2
	                    },
	                    {},
	                    {
	                        text:": ",
	                        border:[false,false,false,false],
	                        colSpan:3
	                    },
	                    {},
	                    {},
	                   
	                    
	                    {
	                        text:"Date",
	                        bold:true,
	                        border:[false,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,false],
	                        colSpan:3
	                    },
	                    {},
	                    {}
	                ],
	                
	               [
	                    {
	                        text:"",
	                        border:[true,false,false,false],
	                        colSpan:5
	                    },
	                    {},
	                    {},
	                    {},
	                    {},
	                   
	                    
	                    {
	                        text:"Alignment Sheet No.	",
	                        bold:true,
	                        border:[false,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,false],
	                        colSpan:3
	                    },
	                    {},
	                    {}
	                ],
	                [
	                    {
	                        text:"",
	                        border:[true,false,false,false],
	                        colSpan:5
	                    },
	                    {},
	                    {},
	                    {},
	                    {},
	                   
	                    
	                    {
	                        text:"Date",
	                        bold:true,
	                        border:[false,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,false],
	                        colSpan:3
	                    },
	                    {},
	                    {}
	                ],
	                 [
	                    {
	                        text:"Chainage From",
                            bold:true,
	                        border:[true,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,false,false],
	                         colSpan:2
	                    },
	                    {},

	                   
	                    
	                    {
	                        text:"To",
	                        bold:true,
	                        border:[false,false,false,false]
	                    },
	                    {
	                       text:": ",
	                        border:[false,false,true,false],
	                         colSpan:5 
	                    },
	                    {},
	                    {},
	                    {},
	                    {}
	                ],
	                
	                
	                
	                
	                [
	                    {
	                        text:"Sr. No.",
	                        alignment:"center",
	                        rowSpan:2,
	                        border:[true,true,true,true]
	                    },
	                   
	                     {
	                        text:"Chainage (m)",
	                        colSpan:2,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {},
	                      {
	                        text:"Section Length        (m)",
	                        rowSpan:2,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"TERRAIN DETAILS   (Normal/Rock/etc)"
,
	                        rowSpan:2,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Details of Gap / Structure in/across ROW",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {},
	                    {},
                      
	                    {
	                        text:"Remarks",
	                        rowSpan:2,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
	                ],
	                [
	                    {},
	                    {
	                        text:"From",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    {
	                        text:"To",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        
	                    },
	                    {
	                       
	                    },
	                    {
	                        text:"Name",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Length (m)",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Detail",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {}
	                ],
	                [
	                    {
	                        text:"1",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
	                ],
	                [
	                    {
	                        text:"2",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
	                ],
	                [
	                    {
	                        text:"3",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
	                ],
	                [
	                    {
	                        text:"4",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
	                ],
	                [
	                    {
	                        text:"5",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
	                ],
	                 [
	                    {
	                        text:"Total",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
	                ],
	               
	                
	                [
	                    {
	                        text:"Progress",
	                        rowSpan:2,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Today",
	                        border:[true,true,true,true],
	                        alignment:"center",
	                        colSpan:2
	                    },
	                    {},
	                    {
	                        text:"Previous",
	                        border:[true,true,true,true],
	                        alignment:"center",
	                        colSpan:2
	                       
	                    },
	                    {},
	                    {
	                         text:"",
	                        rowSpan:2,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Cumulative",
	                        border:[true,true,true,true],
	                        alignment:"center",
	                        colSpan:3
	                    },
	                    

	                    {},
	                    {}
	                    
	                ],
	                [
	                    {
	                        
	                    },
	                    {
	                       text:" ",
	                        border:[true,true,true,true],
	                        alignment:"center",
	                        colSpan:2
	                    },
	                    {},
	                    {
	                        text:" ",
	                        border:[true,true,true,true],
	                        alignment:"center",
	                        colSpan:2
	                    },
	                    {},
	                    {},
	                    {
	                        text:" ",
	                        border:[true,true,true,true],
	                        alignment:"center",
	                        colSpan:3
	                    },
	                    {},
	                    {}
	                ],
	              
	                [
	                     {
	                          text:" ",
	                        border:[true,true,true,true],
	                     },
	                    {
	                        text:"Contractor",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {},
	                    
	                    {
	                        text:"TPIA",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true],
	                        colSpan:4
	                    },
	                    {},
	                    {},
	                    {},
	                    {
	                        text:"VCS / TGLPL",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {}
	                ],
	                [
	                    {
	                        text:"Sign",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {},
	                    {
	                         text:"",
	                        border:[true,true,true,true],
	                        colSpan:4
	                    },
	                    {},
	                    {
	                      
	                    },
	                    {},
	                    {
	                         text:"",
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {},
	                   
	                ],
	                [
	                    {
	                        text:"Name",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {},
	                    {
	                         text:"",
	                        border:[true,true,true,true],
	                        colSpan:4
	                    },
	                    {},
	                   
	                    {
	                        
	                    },
	                    {},
	                    {
	                         text:"",
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {}
	                   
	                ],
	                [
	                    {
	                        text:"Date",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {},
	                    {
	                         text:"",
	                        border:[true,true,true,true],
	                        colSpan:4
	                    },
	                    {},
	                    {
	                        
	                    },
	                    {},
	                    {
	                         text:"",
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {}
	                ]
	            ]
	        },
	        margin:[0,10,0,0],
	        layout:{
	            defaultBorder:false
	        }
	    }
	],
	styles: {
	    rowClearingReport:{
	        fontSize:18
	    },
	    indexPage:{
	        fontSize:20
	    }
	},
	
};