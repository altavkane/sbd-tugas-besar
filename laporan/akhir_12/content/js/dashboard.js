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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9968051118210862, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET riwayat"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [1.0, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.9967948717948718, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "Post login admin"], "isController": false}, {"data": [1.0, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.9967948717948718, 500, 1500, "POST login admin"], "isController": false}, {"data": [1.0, 500, 1500, "GET dashboard"], "isController": false}, {"data": [1.0, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2504, 0, 0.0, 45.56190095846645, 2, 4848, 13.0, 62.0, 66.75, 261.0, 21.028410188365513, 45.69564067525635, 8.410007613246052], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 296, 0, 0.0, 81.75675675675679, 5, 275, 10.0, 257.0, 261.0, 271.05999999999995, 2.613778853116225, 12.161422230144995, 0.8154520220360985], "isController": false}, {"data": ["POST sewa-1", 313, 0, 0.0, 3.5686900958466445, 2, 14, 3.0, 4.0, 5.0, 9.0, 2.787673672960456, 6.261376413876024, 1.046090827618454], "isController": false}, {"data": ["Post login admin-0", 3, 0, 0.0, 270.3333333333333, 212, 343, 256.0, 343.0, 343.0, 343.0, 0.14824331669713892, 0.0835316345061027, 0.035178833942778084], "isController": false}, {"data": ["Post login admin-1", 3, 0, 0.0, 1495.6666666666665, 5, 4477, 5.0, 4477.0, 4477.0, 4477.0, 0.15076134479119552, 0.491004965701794, 0.039457070707070704], "isController": false}, {"data": ["POST sewa", 313, 0, 0.0, 17.712460063897762, 13, 52, 17.0, 22.0, 24.0, 27.860000000000014, 2.78653205847266, 8.123562707543224, 2.1504788517351283], "isController": false}, {"data": ["POST login admin-1", 312, 0, 0.0, 19.51282051282054, 4, 4460, 5.0, 6.0, 7.0, 28.920000000000073, 2.6292504108203767, 3.444867115408924, 0.6803965601693843], "isController": false}, {"data": ["Post login admin", 3, 0, 0.0, 1766.6666666666665, 217, 4821, 262.0, 4821.0, 4821.0, 4821.0, 0.14819937756261423, 0.5661679345946747, 0.07395496282665613], "isController": false}, {"data": ["POST login admin-0", 312, 0, 0.0, 59.02564102564102, 53, 346, 57.0, 58.0, 59.349999999999966, 207.0, 2.624693996012484, 1.4712393713563443, 0.6422731890032052], "isController": false}, {"data": [" POST login admin", 3, 0, 0.0, 2874.333333333333, 213, 4848, 3562.0, 4848.0, 4848.0, 4848.0, 0.1488316713796696, 0.568583494567644, 0.0742704922607531], "isController": false}, {"data": ["POST login admin", 312, 0, 0.0, 78.73076923076917, 57, 4807, 62.0, 64.0, 68.0, 217.35000000000002, 2.6245835997173526, 4.909930108369225, 1.3214350589059187], "isController": false}, {"data": ["GET dashboard", 315, 0, 0.0, 6.171428571428571, 4, 16, 6.0, 7.0, 8.0, 12.839999999999975, 2.787906680355436, 9.079754666977909, 0.9365624004319043], "isController": false}, {"data": [" POST login admin-0", 3, 0, 0.0, 259.6666666666667, 203, 369, 207.0, 369.0, 369.0, 369.0, 0.14887598630340926, 0.08388812900104213, 0.03532896940598482], "isController": false}, {"data": [" POST login admin-1", 3, 0, 0.0, 2614.0, 5, 4478, 3359.0, 4478.0, 4478.0, 4478.0, 0.15161469651791581, 0.4937841922727043, 0.03968040885429828], "isController": false}, {"data": ["POST sewa-0", 313, 0, 0.0, 13.968051118210866, 10, 45, 13.0, 17.0, 21.0, 24.58000000000004, 2.7866064830889488, 1.86480027187219, 1.10484592981847], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2504, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
