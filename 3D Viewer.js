// x, y, z axis positive means direction goes right, up, forward to viewer, negative is the opposite (how to implement? Q. to self)
// cube's middle at (0, 0, 0) if cube unit length at 4 then cneter points of each face is (2,0,0), (0,2,0), (0,0,2) and negatives of each
// take center (2,0,0) 4 unit for sq each side (4,4,0), (-4,-4,0), (4,-4,0), (-4,4,0) this is the concept
//Array is preferered data structure for cube vertices


// Camera is at (0,0,0) looking towards Z axis (positive)
const canvas = document.getElementById("my_Canvas");  
let dpr = window.devicePixelRatio || 1; //Get device pixel ratio, falling back to 1
let ctx = setupCanvas(document.querySelector("#my_Canvas"));  
//querySelector looks for css class name/ id name if .viewer doesn't work test with #3D_View (FIXED)
function startup(){
    dpr = window.devicePixelRatio || 1;
    ctx = setupCanvas(document.querySelector("#my_Canvas"));
    
}
startup();
addEventListener("resize", startup);

const padding = 15;
var deltaTime = 0;
var lastTimestamp = null;
var frameCount = 0;
var fpsTimer = 0; 
let fps = 0;

var fovDegrees = 60;
var radian = (fovDegrees * Math.PI)/180;  //pi x 180 conv to rad
var focalFactor = 1/(Math.tan(radian/2));
var xangle = 0;
var yangle = 0;
var zangle = 0;
var aspect = (canvas.width/dpr) / (canvas.height/dpr);



//this is temporary data
const vertices = [[2,2,-2,1],[2,2,2,1],[2,-2,-2,1],[2,-2,2,1],
                [-2,2,-2,1],[-2,2,2,1],[-2,-2,-2,1],[-2,-2,2,1]
            ];  
// I legit forgot how arrays work while coding this  vertices[0] for calling first member don't forget
const edges = [[0,2],[2,3],[3,1],[1,0],
            [1,5],[3,7],[5,7],[5,4],
            [7,6],[4,6],[4,0],[6,2]
        ];
//(2,0,0), (0,2,0), (0,0,2), (-2,0,0), (0,-2,0), (0,0,-2) 



window.requestAnimationFrame(displayModel);

function drawCircle(arr){
    
    for(let i=0; i<arr.length; i++){
        
        ctx.beginPath();
        ctx.arc(arr[i][0], arr[i][1], 2, 0, Math.PI * 2); //x,y, radius , start angle, end angle 
        ctx.fillStyle = "white";
        ctx.fill();
        ctx.strokeStyle = "white";
        
        ctx.stroke();
    }
}

function drawLine(x1, y1, x2, y2){
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();
}
function angleRotateSpeed(angle, speed, deltaTime){
    angle = angle + (speed * deltaTime);
    return angle;
}

function displayModel(timestamp){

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
    fovDegrees = 60;
    radian = (fovDegrees * Math.PI)/180;
    focalFactor = 1/(Math.tan(radian/2));
    aspect = (canvas.width/dpr) / (canvas.height/dpr);
    var speedx = 60;  // EXPERIMENTING SOON
    var speedy = 20;
    var speedz = 40;
    xangle = angleRotateSpeed(xangle, speedx, deltaTime);
    yangle = angleRotateSpeed(yangle, speedy, deltaTime);
    zangle = angleRotateSpeed(zangle, speedz, deltaTime);
    var radx = angletoRad(xangle);
    var rady = angletoRad(yangle);
    var radz = angletoRad(zangle);
    var disx = 0;
    var disy = 0;
    var disz = 8;
    var Model_Mat = translation_rotationMatrix(radx, rady, radz, disx, disy, disz);
    var projectAR_mat = projection_AR_matrix(aspect, focalFactor);
    var matD = matrixMul4x4(projectAR_mat, Model_Mat);
    
    ctx.clearRect(0, 0, canvas.width/dpr, canvas.height/dpr); //Screen clear

    var MULvertices = [];
    
    for (let i = 0; i<vertices.length; i++){
        MULvertices[i] = matrixXvertice(matD, vertices[i]);

    }
    
    var Finality = dividebyW(MULvertices);  //My brain has reached Finality
    
    const scaled_vertices = scale(Finality);
    const flipped_vertices = flipY(scaled_vertices);
    const shifted_vertices = shift(flipped_vertices);



    ctx.strokeStyle = "blue"; // for drawing cube or whatever model later on
    ctx.lineWidth = 3;

    for(let i=0; i<edges.length; i++){
        var start_pos = edges[i][0];
        var end_pos = edges[i][1];
        var x1=shifted_vertices[start_pos][0];
        var y1=shifted_vertices[start_pos][1];
        var x2=shifted_vertices[end_pos][0];
        var y2=shifted_vertices[end_pos][1];  
        
        drawLine(x1, y1, x2, y2);
        
    }

    ctx.fillStyle = "white";
    ctx.font = "20px monospace";
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(`FPS: ${fps}`, (canvas.width/dpr) - padding, padding);

    window.requestAnimationFrame(displayModel);
}

function angletoRad(angle){
    var radian = (angle * Math.PI)/180;  //pi x 180 conv to rad
    return radian
}

function matrixMul4x4(mat1, mat2){
    const resultMatrix = [
        [0,0,0,0],
        [0,0,0,0],
        [0,0,0,0],
        [0,0,0,0]

    ];
    
    for (let row = 0; row<mat1.length; row++){
        for (let column = 0; column<mat2.length; column++){
            let res = 0;
            for (let k = 0; k<4; k++){
                res += mat1[row][k] * mat2[k][column];
            }
            resultMatrix[row][column] = res;
        }
    }
    return resultMatrix;
}

function matrixXvertice(mat, vertices){
    const result = [0,0,0,0];
    for (let i = 0; i < 4; i++){
        let res = 0;    
        for (let k = 0; k<4; k++){
            
            res += vertices[k] * mat[i][k];
        }
        result[i] = res;
    }
    return result;
}



function translation(Dx, Dy, Dz){
    
    const translation_mat = [[1,0,0,Dx],[0,1,0,Dy],[0,0,1,Dz],[0, 0, 0, 1]]
    
    return translation_mat;
}

function rotationX(θ){
    var Cosine = Math.cos(θ);
    var Sine = Math.sin(θ);
    
    const rotation_matrix = [[1,0,0,0],[0,Cosine,-(Sine),0],[0,Sine,Cosine,0],[0,0,0,1]]; 
    //martix for X rotation [read each array in column wise and it makes sense]

    return rotation_matrix;
}
function rotationY(θ){
    var Cosine = Math.cos(θ);
    var Sine = Math.sin(θ);
    const rotation_matrix = [[Cosine,0,Sine,0],[0,1,0,0],[-(Sine),0,Cosine,0],[0,0,0,1]]; //martix for Y rotation


    return rotation_matrix;
}
function rotationZ(θ){
    var Cosine = Math.cos(θ);
    var Sine = Math.sin(θ);
    const rotation_matrix = [[Cosine,-(Sine),0,0],[Sine,Cosine,0,0],[0,0,1,0],[0,0,0,1]]; //martix for Z rotation

    return rotation_matrix;
}


function translation_rotationMatrix(anglex, angley, anglez, Distancex, Distancey, Distancez){
    
    const ZMat = rotationZ(anglez);
    const XMat = rotationX(anglex);
    const YMat = rotationY(angley);
    const TranslationMat = translation(Distancex, Distancey, Distancez);

    const res1 = matrixMul4x4(ZMat, XMat);
    const res2 = matrixMul4x4(res1, YMat);
    const res3 = matrixMul4x4(TranslationMat, res2);
    return res3;
}

//TIME TO CHANGE PROJECTION AND ASPECT RATIO
//Projection of x and y axis vertices
function projection_AR_matrix(AR, FocFact){
    
    const projection_matrix = [[(FocFact/AR), 0, 0, 0],[0, FocFact, 0, 0],[0, 0, 1, 0],[0, 0, 1, 0]]; //Z-buffer will be implemented soon
    return projection_matrix;
}

function dividebyW(arr){
    const resultvertex = [];
    for(let i = 0; i< arr.length; i++){
        resultvertex.push([arr[i][0]/arr[i][3], arr[i][1]/arr[i][3], arr[i][2]]);
    }
    return resultvertex;
}


function scale(arr){
    var halfHeight = (canvas.height/2)/dpr;
    var halfWidth = (canvas.width/2)/dpr;
    const scaledArray = [];  // was supposed to name scaledVertices ahh but whatever
    for(let i = 0; i<arr.length; i++){
        scaledArray.push([arr[i][0] * halfWidth, arr[i][1] * halfHeight, arr[i][2]]);
    }
    

    return scaledArray;
}

function shift(arr){
    var canvasHeight = (canvas.height/dpr)/2;
    var canvasWidth = (canvas.width/dpr)/2;
    const shiftedVertices = []; 
    for(let i = 0; i<arr.length; i++){
        shiftedVertices.push([arr[i][0] + canvasWidth, arr[i][1] + canvasHeight, arr[i][2]]);
    }

    return shiftedVertices;

}

// Flipping Y axis to opposite direction
function flipY(arr){
    const flippedVertices = [];
    for(let i = 0; i<arr.length; i++){
        flippedVertices.push([arr[i][0], -(arr[i][1]), arr[i][2]]);
    }


    return flippedVertices;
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


