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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.44766857750723954, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5086973328179358, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.5447680690399137, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [0.6, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.71, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [0.1378101402373247, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.5506493506493506, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.4, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.5433766233766234, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.42, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.13870129870129871, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.5341119762699296, 500, 1500, "GET dashboard"], "isController": false}, {"data": [0.63, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.72, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [0.5426105717367853, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 16921, 0, 0.0, 1115.8911411855113, 3, 5070, 1019.0, 1960.0, 2217.0, 2663.779999999999, 140.8463600193111, 330.278252925802, 55.05101425027885], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 2587, 0, 0.0, 987.6250483185157, 6, 2378, 996.0, 1370.2000000000003, 1507.1999999999998, 1850.9599999999991, 22.645902816075353, 104.95908451289863, 7.065936660188906], "isController": false}, {"data": ["POST sewa-1", 1854, 0, 0.0, 875.0070118662352, 3, 1892, 906.0, 1255.0, 1324.25, 1607.8500000000006, 16.318124207858048, 36.65203679499366, 6.1189441710454515], "isController": false}, {"data": ["Post login admin-0", 50, 0, 0.0, 983.9999999999998, 202, 4060, 692.5, 2248.6999999999994, 3377.999999999998, 4060.0, 1.6352694924123496, 0.9214360323456305, 0.3880571158751962], "isController": false}, {"data": ["Post login admin-1", 50, 0, 0.0, 640.12, 4, 4600, 537.0, 1182.2, 2407.799999999989, 4600.0, 1.6154566896061515, 5.262854996607541, 0.42279530548286], "isController": false}, {"data": ["POST sewa", 1854, 0, 0.0, 1778.6003236245945, 15, 3261, 1872.0, 2364.0, 2518.25, 3002.9, 16.255172897524023, 47.38411291657169, 12.540260855961106], "isController": false}, {"data": ["POST login admin-1", 1925, 0, 0.0, 871.072727272727, 4, 4444, 913.0, 1232.0, 1310.0, 1608.96, 16.068983939363587, 21.577983026874854, 4.163808617879562], "isController": false}, {"data": ["Post login admin", 50, 0, 0.0, 1624.3199999999997, 206, 5037, 1387.5, 3855.2999999999993, 4664.649999999998, 5037.0, 1.5929654645087294, 6.08718150646744, 0.7949271019179304], "isController": false}, {"data": ["POST login admin-0", 1925, 0, 0.0, 939.4779220779224, 54, 4038, 984.0, 1292.0, 1384.0, 1848.96, 16.038726233523853, 8.995779159237472, 3.9263635000249955], "isController": false}, {"data": [" POST login admin", 50, 0, 0.0, 1592.1399999999999, 207, 5070, 1386.0, 3926.899999999999, 4676.649999999998, 5070.0, 1.5924581183514874, 6.08524279014587, 0.7946739242945411], "isController": false}, {"data": ["POST login admin", 1925, 0, 0.0, 1810.6784415584411, 58, 4905, 1909.0, 2429.4, 2608.3999999999996, 3145.62, 16.02964443334166, 30.515841959676074, 8.077755160192355], "isController": false}, {"data": ["GET dashboard", 2697, 0, 0.0, 904.5991842788294, 5, 1950, 930.0, 1251.0, 1315.0, 1599.0, 23.699681016529144, 77.20911706166135, 7.961611591490259], "isController": false}, {"data": [" POST login admin-0", 50, 0, 0.0, 920.5799999999997, 202, 4009, 713.0, 2237.7999999999993, 3354.649999999998, 4009.0, 1.6373043421311153, 0.9225826224703648, 0.3885399952518174], "isController": false}, {"data": [" POST login admin-1", 50, 0, 0.0, 671.46, 5, 4619, 514.5, 1217.3999999999999, 2581.349999999987, 4619.0, 1.6156654926164087, 5.263535237664394, 0.42284995314570073], "isController": false}, {"data": ["POST sewa-0", 1854, 0, 0.0, 903.4622437971948, 11, 1945, 948.5, 1232.5, 1305.0, 1634.45, 16.260162601626018, 10.876808397685513, 6.446900406504065], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 16921, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
