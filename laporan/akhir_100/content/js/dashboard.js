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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9308890330953926, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9253992015968064, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.9644012944983819, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [0.98, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [1.0, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [0.8629989212513485, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.9707950243374798, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.9, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.9434829637641968, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.94, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.8510005408328827, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.9641360037261295, 500, 1500, "GET dashboard"], "isController": false}, {"data": [1.0, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [1.0, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [0.9568500539374326, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 15410, 0, 0.0, 269.71855937702975, 2, 4493, 188.0, 571.0, 800.0, 1583.0, 129.3870696893367, 289.023822877309, 51.39238461639379], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 2004, 0, 0.0, 292.65019960079815, 5, 2886, 251.5, 597.0, 779.0, 1475.2500000000025, 17.002214360253507, 78.80804774926399, 5.305030975060873], "isController": false}, {"data": ["POST sewa-1", 1854, 0, 0.0, 187.4039913700109, 2, 1916, 127.0, 447.0, 548.0, 1100.8000000000002, 15.770804447128677, 35.42270530116792, 5.914026746676138], "isController": false}, {"data": ["Post login admin-0", 25, 0, 0.0, 275.76000000000005, 203, 614, 221.0, 432.60000000000014, 572.8999999999999, 614.0, 0.8567218395531339, 0.4827426771700764, 0.20330410840958157], "isController": false}, {"data": ["Post login admin-1", 25, 0, 0.0, 45.52000000000001, 4, 265, 6.0, 219.80000000000007, 258.09999999999997, 265.0, 0.8624853377492582, 2.8089732435486097, 0.2257285844890637], "isController": false}, {"data": ["POST sewa", 1854, 0, 0.0, 397.35436893203894, 12, 3149, 268.0, 865.0, 1119.5, 2915.45, 15.767049078554603, 45.96153904927841, 12.164007088900133], "isController": false}, {"data": ["POST login admin-1", 1849, 0, 0.0, 179.9972958355874, 4, 1848, 123.0, 429.0, 522.5, 1064.0, 15.556116439508665, 20.50811649472068, 4.03034557462561], "isController": false}, {"data": ["Post login admin", 25, 0, 0.0, 321.44, 208, 819, 238.0, 584.8000000000002, 759.8999999999999, 819.0, 0.8562523546939754, 3.271151573791828, 0.42728999340685686], "isController": false}, {"data": ["POST login admin-0", 1849, 0, 0.0, 257.09626825310914, 53, 2600, 188.0, 505.0, 621.5, 1693.5, 15.547352577631656, 8.719610099577892, 3.8075155872930453], "isController": false}, {"data": [" POST login admin", 25, 0, 0.0, 311.9600000000001, 207, 694, 261.0, 599.2000000000002, 678.6999999999999, 694.0, 0.8585459665510491, 3.279913887839555, 0.4284345594800646], "isController": false}, {"data": ["POST login admin", 1849, 0, 0.0, 437.2163331530562, 57, 3207, 317.0, 850.0, 1116.0, 3050.0, 15.546829674348992, 29.215190294162163, 7.8353270488770805], "isController": false}, {"data": ["GET dashboard", 2147, 0, 0.0, 208.89240801117845, 4, 4493, 138.0, 433.20000000000005, 556.7999999999993, 1406.0, 18.262082574894105, 59.48739697276423, 6.134918365003487], "isController": false}, {"data": [" POST login admin-0", 25, 0, 0.0, 234.44000000000003, 202, 394, 208.0, 377.6, 393.4, 394.0, 0.8591360527853191, 0.48410302974329017, 0.20387701252620366], "isController": false}, {"data": [" POST login admin-1", 25, 0, 0.0, 77.24, 4, 363, 36.0, 205.40000000000015, 328.4999999999999, 363.0, 0.8652914301536757, 2.8181122261352622, 0.22646299148553234], "isController": false}, {"data": ["POST sewa-0", 1854, 0, 0.0, 209.81661272923424, 9, 2570, 140.0, 460.0, 604.25, 1364.9500000000041, 15.767451353925702, 10.547537757581814, 6.251548095404137], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 15410, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
