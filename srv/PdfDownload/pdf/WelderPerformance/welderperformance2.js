// playground requires you to assign document definition to a variable called dd

var dd = {
    pageMargins: [25, 30, 25, 30],
    pageOrientation: "landscape",
    pageSize:'A0',
    info : {
        title:'AG&P',
        author: 'Gourishankar',
        subject: 'Reports',
        keywords:'AG&P'
    },
	content: [
	    
	  
	    {
	        style:"WPReport",
	        table:{
	           widths:"*",
	            body:[
	                [
	                    {
	                        image:"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/4RD0RXhpZgAATU0AKgAAAAgABAE7AAIAAAAOAAAISodpAAQAAAABAAAIWJydAAEAAAAcAAAQ0OocAAcAAAgMAAAAPgAAAAAc6gAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFNBTkpFRVYgS1VNQVIAAAWQAwACAAAAFAAAEKaQBAACAAAAFAAAELqSkQACAAAAAzUyAACSkgACAAAAAzUyAADqHAAHAAAIDAAACJoAAAAAHOoAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAyMDE5OjA3OjA4IDE4OjMzOjMxADIwMTk6MDc6MDggMTg6MzM6MzEAAABTAEEATgBKAEUARQBWACAASwBVAE0AQQBSAAAA/+ELIGh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8APD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4NCjx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iPjxyZGY6UkRGIHhtbG5zOnJkZj0iaHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyI+PHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9InV1aWQ6ZmFmNWJkZDUtYmEzZC0xMWRhLWFkMzEtZDMzZDc1MTgyZjFiIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iLz48cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0idXVpZDpmYWY1YmRkNS1iYTNkLTExZGEtYWQzMS1kMzNkNzUxODJmMWIiIHhtbG5zOnhtcD0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wLyI+PHhtcDpDcmVhdGVEYXRlPjIwMTktMDctMDhUMTg6MzM6MzEuNTIwPC94bXA6Q3JlYXRlRGF0ZT48L3JkZjpEZXNjcmlwdGlvbj48cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0idXVpZDpmYWY1YmRkNS1iYTNkLTExZGEtYWQzMS1kMzNkNzUxODJmMWIiIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyI+PGRjOmNyZWF0b3I+PHJkZjpTZXEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj48cmRmOmxpPlNBTkpFRVYgS1VNQVI8L3JkZjpsaT48L3JkZjpTZXE+DQoJCQk8L2RjOmNyZWF0b3I+PC9yZGY6RGVzY3JpcHRpb24+PC9yZGY6UkRGPjwveDp4bXBtZXRhPg0KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8P3hwYWNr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",
	                        alignment:'center',
	                        margin:[0,10,0,10],
	                        border:[true,true,true,true],
	                        colSpan:3
	                    },
	                    {},
	                    {},
	                    {
	                        text:"WELDER PERFORMANCE REPORT",
	                        fontSize:30,
	                        bold:true,
	                        colSpan:9,
	                        alignment:'center',
	                        margin:[0,40,0,0],
	                       	border:[true,true,true,true]
	                    },
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                   
	                  
	                    {
	                        text:"",
	                        alignment:'center',
	                        margin:[0,10,0,10],
	                        border:[true,true,true,true],
	                        colSpan:3
	                    },
	                    {},
	                    {}
	                ],
	                [
	                    {
	                        text:"Project Name",
	                        bold:true,
	                        border:[true,true,false,false],
	                        colSpan:2
	                    },
	                    {},
	                    {
	                        text:": CGS Raikot to SH",
	                        colSpan:13,
	                        border:[false,true,true,false]
	                    },
	                    
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {}
	                   
	                ],
	               
	                [
	                    {
	                        text:"Client",
	                        bold:true,
	                        border:[true,false,false,false],
	                        colSpan:2
	                    },
	                    {},
	                    {
	                        text:": Think Gas Ludhiana Pvt Ltd",
	                        border:[false,false,false,false],
	                        colSpan:8
	                    },
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {
	                        text:"Report Date",
	                        bold:true,
	                        border:[false,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,false],
	                        colSpan:4
	                    },
	                    {},
	                    {},
	                    {}
	                ],
	                [
	                    {
	                        text:"Execution Partner",
	                        bold:true,
	                        border:[true,false,false,false],
	                        colSpan:2
	                    },
	                    {},
	                    {
	                        text:": VCS Pvt Ltd.",
	                        border:[false,false,false,false],
	                        colSpan:8
	                    },
	                   
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {
	                        text:"Period",
	                        bold:true,
	                        border:[false,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,false],
	                        colSpan:4
	                    },
	                    {},
	                    {},
	                    {}
	                   
	                ],
	               
	                 [
	                    {
	                        text:"Contractor",
	                        bold:true,
	                        border:[true,false,false,false],
	                        colSpan:2
	                    },
	                    {},
	                    {
	                        text:": Aneri Construcltion Pvt Ltd",
	                        border:[false,false,true,false],
	                        colSpan:13
	                    },
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {}
	                    
	                ],
	                [
	                    {
	                        text:"Sr. No.",
	                        alignment:"center",
	                        bold:true,
	                        rowSpan:2,
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Name Of the Welder",
	                        rowSpan:2,
	                        bold:true,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"Welder Number",
	                        rowSpan:2,
	                        bold:true,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Size",
	                        rowSpan:2,
	                        bold:true,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Upto Previous Month",
	                        rowSpan:2,
	                        bold:true,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"This Month",
	                        rowSpan:2,
	                        bold:true,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Joints Welded",
	                        rowSpan:2,
	                        bold:true,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"RT",
	                        fontSize:25,
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true],
	                        colSpan:4
	                    },
	                    {},
	                    {},
	                    {},
	                     {
	                        text:"UT",
	                        fontSize:25,
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true],
	                        colSpan:4
	                    },
	                    {},
	                    {},
	                    {}
	                    
	                ],
	               
	                 [
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {
	                        text:"Review",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Accepted",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Repair",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true]
	                    },
	                   
	                    {
	                        text:"% Repair of RT",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"UT Taken",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"UT Accepted",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"Repair",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"% Repair of UT",
	                        alignment:"center",
	                        bold:true,
	                        border:[true,true,true,true]
	                    }
	                    
	                ],
	               
	                [
	                    {
	                        text:"1",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Welder_1",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Welder_1",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
	                    
	                ],
	                 
	                 [
	                    {
	                        text:"Total Joints",
	                        bold:true,
	                        alignment:"center",
	                        border:[true,true,true,true],
	                        colSpan:3
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:" ",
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
	                        text:"TOTAL NO OF JOINTS WELDED",
	                        bold:true,
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {
	                         text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:"PERCENTAGE OF REPAIRS",
	                        alignment:"center",
	                        colSpan:2,
	                        border:[true,true,true,true]
	                    },
	                   {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:"0 %",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:" ",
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
	                        text:"TOTAL NO OF JOINTS REPAIR",
	                        bold:true,
	                        border:[true,true,true,true],
	                        colSpan:2
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:"0",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:" ",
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
	                        text:" ",
	                        colSpan:15,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {}
	                 
	                ],
	                
	                [
	                    {
	                        text:" ",
	                        alignment:"left",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"Contractor",
	                        bold:true,
                            colSpan:7,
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
	                        text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                       text:"Execution Partner",
	                        bold:true,
                            colSpan:7,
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
	                         text:" ",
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
	                        text:"Name",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    {
	                        text:"Aneri Construcltion Pvt Ltd",
                            colSpan:7,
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
	                        text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                       text:" VCS Pvt Ltd.",
                            colSpan:7,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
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
	                        text:"Date",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:" ",
                            colSpan:7,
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
	                        text:" ",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                       text:" ",
                            colSpan:7,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                         text:" ",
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
	                  
	            ]
	        },
	        margin:[0,10,0,0],
	        layout:{
	            defaultBorder:false
	        }
	    }
	],
	styles: {
	    WPReport:{
	        fontSize:18
	    },
	    indexPage:{
	        fontSize:20
	    }
	},
	
};