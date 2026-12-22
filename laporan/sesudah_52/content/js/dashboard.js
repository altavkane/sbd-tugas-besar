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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.036855036855036855, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.1111111111111111, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [0.11538461538461539, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.03571428571428571, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.08035714285714286, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.03571428571428571, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.0, 500, 1500, "GET dashboard"], "isController": false}, {"data": [0.15384615384615385, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 407, 0, 0.0, 24119.35135135135, 10, 67240, 20695.0, 43199.0, 55689.199999999975, 63960.0, 2.911072805430188, 6.739441437905458, 1.0697407459892283], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 44, 0, 0.0, 22883.15909090909, 7905, 42024, 19002.5, 37217.5, 40699.25, 42024.0, 0.3525810535762937, 1.687233686114717, 0.10990769037373592], "isController": false}, {"data": ["POST sewa-1", 27, 0, 0.0, 15742.555555555551, 42, 39133, 15047.0, 32844.6, 37052.19999999999, 39133.0, 0.23067065356685176, 0.518107913284921, 0.08671841627509612], "isController": false}, {"data": ["Post login admin-0", 13, 0, 0.0, 10273.846153846152, 455, 20917, 11501.0, 20500.2, 20917.0, 20917.0, 0.2734654381757751, 0.15409136506584206, 0.0648946303483529], "isController": false}, {"data": ["Post login admin-1", 13, 0, 0.0, 25971.53846153846, 7984, 42468, 24973.0, 42390.8, 42468.0, 42468.0, 0.1451686748333352, 0.47279055719645785, 0.03799336411653694], "isController": false}, {"data": ["POST sewa", 27, 0, 0.0, 38394.592592592606, 16328, 64198, 35437.0, 61296.0, 64102.8, 64198.0, 0.21620236541402754, 0.630441655889913, 0.16700006205808637], "isController": false}, {"data": ["POST login admin-1", 56, 0, 0.0, 18322.89285714286, 10, 46246, 15591.0, 35643.4, 41065.149999999994, 46246.0, 0.41757700940293946, 0.7292159898439305, 0.10791144151684849], "isController": false}, {"data": ["Post login admin", 13, 0, 0.0, 36245.769230769234, 8439, 62492, 36474.0, 62432.4, 62492.0, 62492.0, 0.14443481545674733, 0.551786130924605, 0.07207635810390418], "isController": false}, {"data": ["POST login admin-0", 56, 0, 0.0, 16468.178571428572, 107, 41140, 15728.5, 34393.200000000004, 38291.55, 41140.0, 0.4261990654063351, 0.23874847548213768, 0.10330927401555626], "isController": false}, {"data": [" POST login admin", 13, 0, 0.0, 33097.461538461546, 8292, 62270, 33067.0, 60293.6, 62270.0, 62270.0, 0.14466626605239144, 0.5526703445282767, 0.07219185737575394], "isController": false}, {"data": ["POST login admin", 56, 0, 0.0, 34791.607142857145, 118, 67240, 33526.5, 61000.700000000004, 64324.5, 67240.0, 0.4169179341716362, 0.961614410005286, 0.2088006792598218], "isController": false}, {"data": ["GET dashboard", 36, 0, 0.0, 28802.277777777774, 13537, 47048, 26681.5, 41097.1, 43526.45, 47048.0, 0.2758282509424132, 0.8983273602470195, 0.09266105305096693], "isController": false}, {"data": [" POST login admin-0", 13, 0, 0.0, 9776.692307692309, 375, 19612, 11042.0, 19174.8, 19612.0, 19612.0, 0.27540038979747483, 0.15518166495424116, 0.06535380343826794], "isController": false}, {"data": [" POST login admin-1", 13, 0, 0.0, 23320.384615384617, 7836, 42657, 22025.0, 41933.0, 42657.0, 42657.0, 0.14540411158087824, 0.4735573360568642, 0.038054982327807976], "isController": false}, {"data": ["POST sewa-0", 27, 0, 0.0, 22651.407407407405, 7832, 38686, 18553.0, 36338.0, 38679.6, 38686.0, 0.21627683434796538, 0.14488075987263696, 0.08575038549343159], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 407, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
