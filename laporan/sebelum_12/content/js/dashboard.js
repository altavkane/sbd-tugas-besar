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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.883322559793148, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9855072463768116, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [0.8842592592592593, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.5, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [0.8913043478260869, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.9337899543378996, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.9200913242009132, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.8470319634703196, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.0, 500, 1500, "GET dashboard"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [0.9251207729468599, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1547, 0, 0.0, 608.2113768584356, 3, 13238, 139.0, 749.0, 2509.3999999999896, 9554.279999999999, 12.5010101010101, 25.828772095959597, 5.05245422979798], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST sewa-1", 207, 0, 0.0, 121.24154589371975, 3, 6904, 58.0, 225.20000000000002, 277.79999999999995, 946.9599999999998, 1.9849831707948562, 4.458458293777509, 0.7460449420087646], "isController": false}, {"data": ["GET riwayat", 216, 0, 0.0, 345.44907407407413, 7, 6669, 59.0, 593.4000000000002, 1086.7499999999995, 5859.709999999982, 2.061206378288626, 9.605702208759173, 0.6430366740860554], "isController": false}, {"data": ["Post login admin-0", 3, 0, 0.0, 855.6666666666666, 704, 1080, 783.0, 1080.0, 1080.0, 1080.0, 0.14458528121837197, 0.08147041724902405, 0.03431076497662538], "isController": false}, {"data": ["Post login admin-1", 3, 0, 0.0, 11606.333333333334, 10425, 12322, 12072.0, 12322.0, 12322.0, 12322.0, 0.09340847526232213, 0.3042160791014105, 0.024446749385060872], "isController": false}, {"data": ["POST sewa", 207, 0, 0.0, 388.8502415458941, 20, 8588, 184.0, 806.4000000000001, 1157.9999999999995, 6758.919999999964, 1.983518589497892, 5.7837091857512455, 1.5319286154896512], "isController": false}, {"data": ["POST login admin-1", 219, 0, 0.0, 371.08675799086745, 6, 12532, 75.0, 490.0, 972.0, 10296.600000000013, 1.8467298546227275, 2.4338877695255845, 0.4775429164417985], "isController": false}, {"data": ["Post login admin", 3, 0, 0.0, 12462.666666666666, 11505, 13027, 12856.0, 13027.0, 13027.0, 13027.0, 0.09140210834196576, 0.349184617025166, 0.04561179429955517], "isController": false}, {"data": ["POST login admin-0", 219, 0, 0.0, 301.5251141552512, 70, 6105, 143.0, 559.0, 726.0, 4472.200000000029, 1.8461849725601276, 1.0345027550517185, 0.4514449795781594], "isController": false}, {"data": [" POST login admin", 3, 0, 0.0, 10655.0, 9252, 13128, 9585.0, 13128.0, 13128.0, 13128.0, 0.1017708121310808, 0.3887963057195196, 0.050786020506818644], "isController": false}, {"data": ["POST login admin", 219, 0, 0.0, 672.9999999999995, 77, 13238, 229.0, 870.0, 2555.0, 10981.800000000016, 1.839702287447182, 3.45549603182937, 0.9255854469258491], "isController": false}, {"data": ["GET dashboard", 35, 0, 0.0, 7770.999999999999, 7169, 12206, 7597.0, 8351.199999999999, 10057.999999999989, 12206.0, 0.31928188941899815, 1.0398487316526943, 0.10725875972669471], "isController": false}, {"data": [" POST login admin-0", 3, 0, 0.0, 458.6666666666667, 279, 729, 368.0, 729.0, 729.0, 729.0, 0.14872099940511602, 0.08380079751635931, 0.03529219028851874], "isController": false}, {"data": [" POST login admin-1", 3, 0, 0.0, 10196.0, 8883, 12399, 9306.0, 12399.0, 12399.0, 12399.0, 0.10435145570280704, 0.33985557106334136, 0.027310732547219035], "isController": false}, {"data": ["POST sewa-0", 207, 0, 0.0, 267.24637681159396, 14, 6429, 101.0, 599.0000000000001, 1074.6, 3927.879999999979, 1.9836136265631736, 1.3286041337262229, 0.7864718089693833], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1547, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
