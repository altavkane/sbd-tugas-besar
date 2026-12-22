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

    var data = {"OkPercent": 92.45283018867924, "KoPercent": 7.547169811320755};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6981132075471698, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [1.0, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [1.0, 500, 1500, "GET dashboard-1"], "isController": false}, {"data": [1.0, 500, 1500, "GET dashboard-0"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.2, 500, 1500, "GET dashboard"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 53, 4, 7.547169811320755, 1338.339622641509, 4, 8567, 37.0, 6183.4, 8528.2, 8567.0, 3.833912037037037, 8.094716955114293, 1.3566193757233795], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST sewa-1", 5, 0, 0.0, 9.0, 7, 12, 9.0, 12.0, 12.0, 12.0, 1.1930326890956813, 2.679663266523503, 0.4476202726079695], "isController": false}, {"data": ["GET riwayat", 1, 0, 0.0, 91.0, 91, 91, 91.0, 91.0, 91.0, 91.0, 10.989010989010989, 61.394660027472526, 3.412603021978022], "isController": false}, {"data": ["Post login admin-0", 1, 0, 0.0, 2370.0, 2370, 2370, 2370.0, 2370.0, 2370.0, 2370.0, 0.4219409282700422, 0.23775382383966243, 0.10012856012658228], "isController": false}, {"data": ["GET dashboard-1", 4, 0, 0.0, 6.75, 4, 10, 6.5, 10.0, 10.0, 10.0, 1.3059092393078682, 1.5724473555337903, 0.15686214495592554], "isController": false}, {"data": ["GET dashboard-0", 4, 0, 0.0, 9.25, 5, 17, 7.5, 17.0, 17.0, 17.0, 1.3054830287206267, 0.49465567885117495, 0.23840363903394254], "isController": false}, {"data": ["Post login admin-1", 1, 0, 0.0, 6154.0, 6154, 6154, 6154.0, 6154.0, 6154.0, 6154.0, 0.16249593760155998, 0.5303334213519663, 0.04252823366915827], "isController": false}, {"data": ["POST sewa", 5, 0, 0.0, 58.2, 30, 116, 41.0, 116.0, 116.0, 116.0, 1.1641443538998835, 3.393753637951106, 0.8983465512223516], "isController": false}, {"data": ["POST login admin-1", 6, 0, 0.0, 2064.666666666667, 10, 6197, 16.0, 6197.0, 6197.0, 6197.0, 0.5421033610408384, 1.7692474927719553, 0.14187861402240695], "isController": false}, {"data": ["Post login admin", 1, 0, 0.0, 8524.0, 8524, 8524, 8524.0, 8524.0, 8524.0, 8524.0, 0.11731581417175034, 0.44898503490145475, 0.05854334086109808], "isController": false}, {"data": ["POST login admin-0", 6, 0, 0.0, 934.5, 209, 2370, 223.5, 2370.0, 2370.0, 2370.0, 0.4470272686633885, 0.2518893886902101, 0.10608166629414394], "isController": false}, {"data": [" POST login admin", 1, 0, 0.0, 8538.0, 8538, 8538, 8538.0, 8538.0, 8538.0, 8538.0, 0.11712344811431248, 0.4482488214453033, 0.05844734568985711], "isController": false}, {"data": ["POST login admin", 6, 0, 0.0, 3000.333333333333, 220, 8567, 238.5, 8567.0, 8567.0, 8567.0, 0.44639535748828213, 1.7084212949185327, 0.2227617457778439], "isController": false}, {"data": ["GET dashboard", 5, 4, 80.0, 15.2, 9, 22, 16.0, 22.0, 22.0, 22.0, 1.2242899118511263, 2.3495845066111656, 0.37493878550440746], "isController": false}, {"data": [" POST login admin-0", 1, 0, 0.0, 2374.0, 2374, 2374, 2374.0, 2374.0, 2374.0, 2374.0, 0.42122999157540014, 0.23735322767481043, 0.09995985151642796], "isController": false}, {"data": [" POST login admin-1", 1, 0, 0.0, 6163.0, 6163, 6163, 6163.0, 6163.0, 6163.0, 6163.0, 0.1622586402725945, 0.529558960733409, 0.04246612850884309], "isController": false}, {"data": ["POST sewa-0", 5, 0, 0.0, 49.0, 23, 104, 32.0, 104.0, 104.0, 104.0, 1.1671335200746966, 0.7809764530812325, 0.46275020424836605], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Test failed: text expected to contain /barang terlaris/", 4, 100.0, 7.547169811320755], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 53, 4, "Test failed: text expected to contain /barang terlaris/", 4, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["GET dashboard", 5, 4, "Test failed: text expected to contain /barang terlaris/", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
