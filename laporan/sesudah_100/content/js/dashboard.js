/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.026041666666666668, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.05263157894736842, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [0.06, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.03424657534246575, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.06164383561643835, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.0136986301369863, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.0, 500, 1500, "GET dashboard"], "isController": false}, {"data": [0.08, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 480, 0, 0.0, 54397.72708333331, 9, 136497, 41546.0, 102786.00000000001, 122466.19999999998, 132718.66999999998, 2.4998047027575967, 5.626803447972815, 0.8843404974871756], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 27, 0, 0.0, 65237.14814814815, 6135, 97621, 75112.0, 96458.0, 97359.0, 97621.0, 0.15179369550184682, 0.7373918996980993, 0.047270823143478774], "isController": false}, {"data": ["POST sewa-1", 19, 0, 0.0, 40568.894736842114, 897, 98002, 31266.0, 97929.0, 98002.0, 98002.0, 0.11259859785114466, 0.2529070068922194, 0.042282347651133985], "isController": false}, {"data": ["Post login admin-0", 25, 0, 0.0, 22586.2, 415, 35179, 31212.0, 34620.2, 35027.2, 35179.0, 0.41178699082538583, 0.23203231807250746, 0.09771898317438356], "isController": false}, {"data": ["Post login admin-1", 25, 0, 0.0, 52084.16, 7470, 104548, 46270.0, 95515.80000000002, 102696.4, 104548.0, 0.15165761776214018, 0.4939239797233765, 0.039691642148685126], "isController": false}, {"data": ["POST sewa", 19, 0, 0.0, 100391.10526315791, 40312, 134415, 98084.0, 132189.0, 134415.0, 134415.0, 0.10686945614696237, 0.31158356804772, 0.08250304437332313], "isController": false}, {"data": ["POST login admin-1", 73, 0, 0.0, 43999.60273972603, 9, 102462, 35837.0, 91784.40000000001, 97888.8, 102462.0, 0.391374743998027, 0.7684090633410536, 0.10134109515231447], "isController": false}, {"data": ["Post login admin", 25, 0, 0.0, 74670.71999999999, 7885, 136497, 80181.0, 128480.00000000001, 134895.6, 136497.0, 0.1512767759893501, 0.5779245582718141, 0.07549065676812296], "isController": false}, {"data": ["POST login admin-0", 73, 0, 0.0, 33379.931506849316, 152, 96148, 31951.0, 80336.40000000004, 91269.1, 96148.0, 0.3927983384092205, 0.22023968265391775, 0.09493116948979262], "isController": false}, {"data": [" POST login admin", 25, 0, 0.0, 71741.44, 7745, 131661, 76326.0, 125071.6, 130690.2, 131661.0, 0.1558982545631419, 0.5955800506357531, 0.07779688289234914], "isController": false}, {"data": ["POST login admin", 73, 0, 0.0, 77379.95890410959, 164, 134415, 83913.0, 126307.60000000002, 132227.9, 134415.0, 0.39104768639046916, 0.9870250344175532, 0.1957644814868383], "isController": false}, {"data": ["GET dashboard", 27, 0, 0.0, 70986.14814814815, 13035, 102822, 83287.0, 100608.6, 102321.59999999999, 102822.0, 0.14732522862692887, 0.4798140990925857, 0.049492068991858915], "isController": false}, {"data": [" POST login admin-0", 25, 0, 0.0, 22243.16, 359, 34838, 30782.0, 34539.0, 34769.0, 34838.0, 0.4136744216831585, 0.23309584112420162, 0.09816687936426516], "isController": false}, {"data": [" POST login admin-1", 25, 0, 0.0, 49497.79999999999, 7331, 99926, 42611.0, 92457.20000000001, 98810.9, 99926.0, 0.1563017749629565, 0.5090492377943944, 0.04090710516608626], "isController": false}, {"data": ["POST sewa-0", 19, 0, 0.0, 59821.57894736842, 9045, 93239, 71246.0, 89817.0, 93239.0, 93239.0, 0.10741138560687433, 0.07190755024308892, 0.04258693609022557], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 480, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
