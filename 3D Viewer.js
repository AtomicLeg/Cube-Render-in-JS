const canvas = document.getElementById("my_Canvas");  
const dpr = window.devicePixelRatio || 1; //Get device pixel ratio, falling back to 1
const ctx = setupCanvas(document.querySelector("#my_Canvas"));  
//querySelector looks for css class name/ id name if .viewer doesn't work test with #3D_View (FIXED)

var x = 0;
var y = 0;
var direction = 1;
const speed = 100;
const padding = 15;
var deltaTime = 0;
var lastTimestamp = null;
var frameCount = 0;
var fpsTimer = 0; 
let fps = 0;



window.requestAnimationFrame(pushRect);


function pushRect(timestamp){
    
    
    
    if (lastTimestamp == null){
        lastTimestamp = timestamp;
    }
    var dt = (timestamp - lastTimestamp)/1000; //to get seconds for deltatime
    lastTimestamp = timestamp;
    deltaTime = Math.min(0.1, dt); //capping deltatime to 0.1s
    frameCount++;
    fpsTimer += deltaTime;
    if(fpsTimer>=1){
        fps = Math.round(frameCount/ fpsTimer);
        frameCount = 0;
        fpsTimer = 0;
    }
    
    //Value gets updated
    if(x > (canvas.width/dpr)-150){
        direction = -1;
    }    
    if(x < 0){
        direction = 1;
    }
    x += speed * direction * deltaTime;
    
    ctx.clearRect(0, 0, canvas.width/dpr, canvas.height/dpr); //Screen clear
    //It gets drawn
    ctx.fillStyle = "red";
    ctx.fillRect(x, y, 150, 60); //(x,y,width, height)

    ctx.fillStyle = "white";
    ctx.font = "20px monospace";
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(`FPS: ${fps}`, (canvas.width/dpr) - padding, padding);
    window.requestAnimationFrame(pushRect);    

}


//Function from https://web.dev/articles/canvas-hidipi
function setupCanvas(canvas){       
    
    var rect = canvas.getBoundingClientRect(); //Get size of Canvas in CSS pixels
    //size * the device pixel ratio
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    var ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    return ctx;

}


