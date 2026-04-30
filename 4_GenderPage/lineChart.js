var margin = { top: 40, right: 100, bottom: 40, left: 60 };
var width = 1000 - margin.left - margin.right;
var height = 500 - margin.top - margin.bottom;

var svg = d3.select("#lineChart")
    .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
    .append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")")

d3.csv("Unemployment Line Chart Data.csv").then(function(data) {
    var allGroup = Object.keys(data[0]).filter(key => key !== "Year");
	console.log(allGroup)

    d3.select("#selectButton")
      .selectAll('myOptions')
      .data(allGroup)
      .enter()
      .append('option')
      .text(function (d) { return d; }) 
      .attr("value", function (d) { return d; }) 

    var myColor = d3.scaleOrdinal()
        .domain(allGroup)
        .range(["lightgreen", "steelblue", "pink"]);

    var x =d3.scaleLinear()
        .domain(d3.extent(data, function(d) { return d.Year;}))
        .range([0, width + 175]);

    svg.append("g")
        .attr("transform", "translate(0," + (height + 50) + ")")
        .call(d3.axisBottom(x).ticks(10).tickFormat(d3.format("d")))

    svg.append("text")
        .attr("y", height + 85)
        .attr("x", (width + 175)/2)
        .attr("text-anchor", "middle")
        .attr("stroke", "black")
        .text("Year");

    var y = d3.scaleLinear()
        .domain([0, d3.max(data, function(d){ return +d.Female;})])
        .range([height+50, 0]);

    svg.append("g")
        .call(d3.axisLeft(y));

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", -40)
        .attr("x", -height/2 )
        .attr("text-anchor", "middle")
        .attr("stroke", "black")
        .text("Unemployment Rate (%)");

    var line = svg
        .append("g")
        .append("path")
            //.datum(data.filter(function(d) {return d.name == allGroup[0]}))
            .datum(data)
            .attr("d", d3.line()
                .x(function(d) { return x(d.Year)})
                .y(function(d) { return y(+d.Total)})
            )
        .attr("stroke", function(d){ return myColor(d)})
        .style("stroke-width", 4)
        .style("fill", "none")
        .style("filter", "drop-shadow(0px 2px 2px rgba(0,0,0,0.2))");

    


    const dotsGroup = svg.append("g").attr("class", "dots-group");
                
    svg.append("g")
        .attr("class", "grid")
        .attr("transform", "translate(0," + (height + 50) + ")")
        .call(d3.axisBottom(x).tickSize(-height - 50).tickFormat(""))
        .selectAll("line")
        .attr("stroke", "#8a8a8a23");

    svg.append("g")
        .attr("class", "grid")
        .call(d3.axisLeft(y).tickSize(-width - 175).tickFormat(""))
        .selectAll("line")
        .attr("stroke", "#8a8a8a23");

    svg.selectAll(".tick text")
        .style("font-size", "12px")
        .style("font-family", "Segoe UI, sans-serif");

    var tooltip = d3.select("body")
        .append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("background", "#fff")
        .style("padding", "8px 12px")
        .style("border", "1px solid #ccc")
        .style("border-radius", "5px")
        .style("box-shadow", "0px 2px 6px rgba(0,0,0,0.15)")
        .style("pointer-events", "none")
        .style("font-family", "Segoe UI, sans-serif")
        .style("font-size", "13px")
        .style("opacity", 0);

    function update2(selectedGroup) {
        var lineGenerator = d3.line()
            .x(function(d) { return x(+d.Year); })
            .y(function(d) { return y(+d[selectedGroup]); });

        line.interrupt();

        line
            .datum(data)
            .attr("d", lineGenerator)
            .attr("stroke", myColor(selectedGroup))
            .attr("fill", "none");

        const pathLength = line.node().getTotalLength();

        line
            .attr("stroke-dasharray", pathLength + " " + pathLength)
            .attr("stroke-dashoffset", pathLength)
            .transition()
            .delay(900)
            .duration(3500)
            .ease(d3.easeLinear)
            .attr("stroke-dashoffset", 0);

        const dots = dotsGroup.selectAll(".dot")
            .data(data);

        const dotsEnter = dots.enter()
            .append("circle")
            .attr("class", "dot")
            .attr("r", 5)
            .attr("opacity", 0.85)
            .attr("cx", d => x(+d.Year))
            .attr("cy", d => y(+d[selectedGroup]));

            

        dotsEnter.merge(dots)
            .attr("fill", myColor(selectedGroup))
            .on("mouseover", function(event, d) {
                d3.select(this)
                    .transition().duration(150)
                    .attr("r", 7)
                    .attr("fill", "orange");
                    

                
                tooltip.transition().duration(150).style("opacity", 1);

                tooltip
                    .html(`
                        <b style="color:${myColor(selectedGroup)};">${selectedGroup}</b><br>
                        <span>Year: <b>${d.Year}</b></span><br>
                        <span>Rate: <b>${d[selectedGroup]}%</b></span>
                    `)
                    .style("left", (event.pageX + 12) + "px")
                    .style("top", (event.pageY - 35) + "px")
                })
            .on("mousemove", function(event) {
                tooltip
                    .style("left", (event.pageX + 12) + "px")
                    .style("top", (event.pageY - 35) + "px");
                })
            .on("mouseout", function(event, d) {
                d3.select(this)
                    .transition().duration(150)
                    .attr("r", 5)
                    .attr("fill", myColor(selectedGroup));  // ensure revert color
                tooltip.transition().duration(200).style("opacity", 0);

            })
            .transition()
            .duration(800)
            .attr("cx", d => x(+d.Year))
            .attr("cy", d => y(+d[selectedGroup]));

        dots.exit().remove();

        
        
            
    }



    d3.select("#selectButton").on("change", function(d){
        var selectedOption = d3.select(this).property("value")
        update2(selectedOption)
    }) 

    update2("Total")

})
