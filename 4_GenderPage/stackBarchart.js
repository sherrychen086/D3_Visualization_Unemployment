var margin = { top: 40, right: 100, bottom: 40, left: 70 };
var width = 800 - margin.left - margin.right;
var height = 530 - margin.top - margin.bottom;

var svg2 = d3.select("#stackedBarChart")
    .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
    .append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

d3.csv("StackBarchartData.csv").then(function(data) {
    var allCountries = Array.from(new Set(data.map(function(d) { return d.Country; })));
    
    var colors = d3.scaleOrdinal()
        .domain(["Male", "Female"])
        .range(["#50a2ffff", "#ff81b1ff"]); 

    
    var groups = ["Agriculture", "Non-agriculture", "Industry", "Services"];

    var x = d3.scaleBand()
        .domain(groups)
        .range([0, width+100])
        .padding([0.2]);

    svg2.append("g")
        .attr("transform", "translate(0," + (height+125) + ")")
        .call(d3.axisBottom(x))

    svg2.selectAll(".tick text")
        .style("font-size", "13px")
        .style("font-family", "Segoe UI, sans-serif");

    svg2.selectAll(".domain, .tick line")
        .attr("stroke", "#999")
        .attr("stroke-width", 0.8);

    svg2.append("text")
        .attr("y", height + 40 + 125)
        .attr("x", (width+100)/2)
        .attr("text-anchor", "middle")
        .attr("stroke", "black")
        .text("Economic Activities");
    
    


    // var y = d3.scaleLinear()
    //     .domain([0, d3.max(groupedMax, function(d) { return d[1]; })])
    //     .range([height, 0]);

    // svg2.append("g")
    //     .attr("class", "y-axis")
    //     .call(d3.axisLeft(y));

    d3.select("#countrySelectButton")
        .selectAll('myOptions')
        .data(allCountries)
        .enter()
        .append("option")
        .text(function(d) { return d; })
        .attr("value", function(d) { return d; });

    // Tooltip setup
    var tooltip = d3.select("body")
        .append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("background", "#fff")
        .style("padding", "8px 12px")
        .style("border", "1px solid #ccc")
        .style("border-radius", "5px")
        .style("box-shadow", "0px 2px 6px rgba(0,0,0,0.15)")
        .style("font-family", "Segoe UI, sans-serif")
        .style("font-size", "13px")
        .style("pointer-events", "none")
        .style("opacity", 0);

    function drawChart(selectedCounntry) {
        var filterData = data.filter(function(d) {return d.Country === selectedCounntry; });

        var groupedData = [];
        groups.forEach(function(group) {
            var row = { group: group };
            filterData.forEach(function(d) {
                if (d["Economic Activity"] === group) {
                    row[d.Gender] = +d.Value;
                }
            });
            groupedData.push(row);
        });

        svg2.selectAll(".y-axis").remove();
        svg2.selectAll(".grid").remove();

        var y = d3.scaleLinear()
            .domain([0, d3.max(groupedData, function(d) {
                return (d.Male || 0) + (d.Female || 0);
            }) * 1.05 ])
            .range([height+125, 0]);

        svg2.append("g")
            .attr("class", "y-axis")
            .call(d3.axisLeft(y).ticks(5));

        svg2.selectAll(".tick text")
            .style("font-size", "12px")
            .style("font-family", "Segoe UI, sans-serif");
            
        svg2.selectAll(".domain, .tick line")
            .attr("stroke", "#999")
            .attr("stroke-width", 0.8);
            
        svg2.append("g")
            .attr("class", "grid")
            .call(d3.axisLeft(y)
                .tickSize(-width - 100)
                .tickFormat(""))
            .selectAll("line")
            .attr("stroke", "#bcbcbcff")
            .attr("stroke-dasharray", "3,3")
            .attr("opacity", 0.5);


        svg2.append("g")
            .attr("class", "grid")
            .attr("transform", "translate(0," + (height+125) + ")")
            .call(d3.axisBottom(x).tickSize(-height - 125).tickFormat(""))
            .selectAll("line")
            .attr("stroke", "#bcbcbcff")
            .attr("stroke-dasharray", "3,3")
            .attr("opacity", 0);
            
        svg2.append("text")
            .attr("transform", "rotate(-90)")
            .attr("y", -55)
            .attr("x", -(height+125)/2 )
            .attr("text-anchor", "middle")
            .attr("stroke", "black")
            .text("Youth Employment (Thousands)");

        var stack = d3.stack()
            .keys(["Male", "Female"])
        
        var series = stack(groupedData);

        svg2.selectAll(".stackc-group").remove();

        var groupsG = svg2.selectAll(".stackc-group")
            .data(series)
            .enter()
            .append("g")
            .attr("class", "stackc-group")
            .attr("fill", function(d) { return colors(d.key); });


        groupsG.selectAll("rect")
            .data(function(d) { return d; })
            .enter()
            .append("rect")
            .attr("x", function(d) { return x(d.data.group); })
            .attr("y", height+125) 
            .attr("height", 0) 
            .attr("width", x.bandwidth())
                .on("mouseover", function(event, d) {
                    const gender = d3.select(this.parentNode).datum().key; 

                    d3.select(this)
                        .attr("opacity", 0.8)
                        .attr("stroke", "#333")
                        .attr("stroke-width", 1.2);

                    tooltip.transition().duration(150).style("opacity", 1);

                    tooltip.html(`
                        <b style="color:${colors(gender)};">${gender}</b><br>
                        Sector: <b>${d.data.group}</b><br>
                        ${gender}: <b>${d3.format(",.0f")(d.data[gender])} thousand</b>
                    `)
                    .style("left", (event.pageX + 12) + "px")
                    .style("top", (event.pageY - 35) + "px");
                })
                .on("mousemove", function(event) {
                    tooltip
                        .style("left", (event.pageX + 12) + "px")
                        .style("top", (event.pageY - 35) + "px");
                })
                .on("mouseout", function() {
                    d3.select(this)
                        .attr("opacity", 1)
                        .attr("stroke", "none");

                    tooltip.transition().duration(200).style("opacity", 0);
                })
            .transition()
            .duration(1000)
            .ease(d3.easeBackOut)
            .attr("y", function(d) { return y(d[1]) - 0.6; })
            .attr("height", function(d) { return y(d[0]) - y(d[1]); })
            
    }

   

    d3.select("#countrySelectButton").on("change", function(d) {
        var selectedCountry = d3.select(this).property("value");
        drawChart(selectedCountry);

    });
    drawChart(allCountries[0]);

})