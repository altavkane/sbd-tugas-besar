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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9971988795518207, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET riwayat"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [1.0, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.9967845659163987, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "Post login admin"], "isController": false}, {"data": [1.0, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.9967845659163987, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.9968152866242038, 500, 1500, "GET dashboard"], "isController": false}, {"data": [1.0, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2499, 0, 0.0, 45.23329331732704, 2, 4812, 14.0, 62.0, 72.0, 266.0, 21.012006861063462, 45.691780544765074, 8.405341392560455], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 295, 0, 0.0, 84.50847457627118, 7, 317, 12.0, 261.0, 266.0, 283.28000000000065, 2.607389075481704, 12.152704889959342, 0.813445316643097], "isController": false}, {"data": ["POST sewa-1", 313, 0, 0.0, 3.696485623003195, 2, 9, 3.0, 5.0, 5.300000000000011, 7.0, 2.7771862578080637, 6.237820696248581, 1.0416528029173766], "isController": false}, {"data": ["Post login admin-0", 3, 0, 0.0, 291.6666666666667, 202, 419, 254.0, 419.0, 419.0, 419.0, 0.14862521674510776, 0.08374682623235076, 0.035269460614317565], "isController": false}, {"data": ["Post login admin-1", 3, 0, 0.0, 1394.0, 5, 4172, 5.0, 4172.0, 4172.0, 4172.0, 0.1517297187942545, 0.49519601583046735, 0.0397105123406838], "isController": false}, {"data": ["POST sewa", 313, 0, 0.0, 19.830670926517566, 14, 135, 18.0, 25.0, 27.0, 45.320000000000164, 2.7761270809866336, 8.092726760468128, 2.1419465429235367], "isController": false}, {"data": ["POST login admin-1", 311, 0, 0.0, 19.12218649517686, 3, 4149, 5.0, 7.0, 10.399999999999977, 29.159999999999968, 2.6279543361246547, 3.443496209112495, 0.6800445791048055], "isController": false}, {"data": ["Post login admin", 3, 0, 0.0, 1686.3333333333335, 208, 4591, 260.0, 4591.0, 4591.0, 4591.0, 0.1485810509633005, 0.5686417370363034, 0.0741454267990689], "isController": false}, {"data": ["POST login admin-0", 311, 0, 0.0, 59.9453376205788, 53, 421, 57.0, 59.0, 63.0, 204.76, 2.6218838783648213, 1.4696476501049596, 0.6415820587479029], "isController": false}, {"data": [" POST login admin", 3, 0, 0.0, 1749.6666666666665, 209, 4812, 228.0, 4812.0, 4812.0, 4812.0, 0.14886121173026348, 0.5697139538778346, 0.0742852335880514], "isController": false}, {"data": ["POST login admin", 311, 0, 0.0, 79.28295819935694, 58, 4570, 62.0, 67.0, 72.0, 210.76, 2.6217954662327916, 4.905024128843122, 1.3200112516965798], "isController": false}, {"data": ["GET dashboard", 314, 0, 0.0, 18.78980891719745, 4, 3805, 6.0, 8.0, 10.0, 21.550000000000068, 2.775837834492879, 9.059423869995316, 0.9325080225249516], "isController": false}, {"data": [" POST login admin-0", 3, 0, 0.0, 277.6666666666667, 202, 424, 207.0, 424.0, 424.0, 424.0, 0.14891293557033655, 0.08390894904695721, 0.035337737640226345], "isController": false}, {"data": [" POST login admin-1", 3, 0, 0.0, 1472.0, 7, 4388, 21.0, 4388.0, 4388.0, 4388.0, 0.15206041867301942, 0.4962753117238583, 0.0397970626995793], "isController": false}, {"data": ["POST sewa-0", 313, 0, 0.0, 15.92012779552716, 10, 128, 15.0, 21.0, 23.0, 40.320000000000164, 2.776200950826652, 1.8573344950729085, 1.1007202988629106], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2499, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
