const cl= console.log;

const Base_URL = `https://for-crud-13bdf-default-rtdb.asia-southeast1.firebasedatabase.app/`

const Post_URL = `${Base_URL}/posts.json`


const PostForm = document.getElementById('PostForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const postContainer = document.getElementById('postContainer');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const spinner = document.getElementById('spinner');

let PostArr = [];

function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
};


function MakeAPICall(method,api_url,body=null){
    return new Promise((resolve,reject)=>{
        let xhr = new XMLHttpRequest()

        xhr.open(method,api_url)

        xhr.send(body ? JSON.stringify(body):null)

        xhr.onload = function(){
            if(xhr.status>=200 && xhr.status<=299){
                let res = JSON.parse(xhr.response)
                resolve(res)
            }else{
                reject(xhr)
            }
        }
        xhr.onerror = function(){
            reject(xhr)
        }
    })
};


function CreatePost(arr){
    let result = ''
    arr.forEach(p => {
        result+=`
        <div class="col-md-4 mb-3" id='${p.id}'>
                    <div class="card h-100">
                        <div class="card-header">
                            <h3>${p.title}</h3>
                        </div>

                        <div class="card-body">
                            <p>${p.body}</p>
                        </div>

                        <div class="card-footer d-flex justify-content-between">
                            <button onclick='onEdit(this)' class="btn btn-primary btn-sm">Edit</button>
                            <button onclick='onDelete(this)' class="btn btn-danger btn-sm">Delete</button>
                        </div>
                    </div>
        </div>
        `
    });
    postContainer.innerHTML = result;
}


async function fetchPost(){
    try{
        let res = await MakeAPICall('GET',Post_URL,null)
        for (const key in res) {
        res[key].id = key
        PostArr.unshift(res[key])
        CreatePost(PostArr)
        }
    }
    catch(err){
        snackbar('error', 'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}
fetchPost();


async function onPostSubmit(eve){
    eve.preventDefault();

    let NEW_POST = {
        title: titleControl.value,
        body: bodyControl.value,
        userId : userIdControl.value
    }

    try{
        let res = await MakeAPICall('POST',Post_URL,NEW_POST)
        NEW_POST.id = res.id
        SingelPostCreate(NEW_POST);
        snackbar('New Post created successfully !!!!!', 'success')
    }
    catch(err){
        snackbar('error', 'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

function SingelPostCreate(obj){
    let col = document.createElement('div')
    col.className = "col-md-4 mb-3"
    col.id = obj.id
    col.innerHTML = `
    <div class="card h-100">
        <div class="card-header">
            <h3>${obj.title}</h3>
        </div>

        <div class="card-body">
            <p>${obj.body}</p>
        </div>

        <div class="card-footer d-flex justify-content-between">
            <button onclick='onEdit(this)' class="btn btn-primary btn-sm">Edit</button>
            <button onclick='onDelete(this)' class="btn btn-danger btn-sm">Delete</button>
        </div>
    </div>
    `
    postContainer.prepend(col)
    PostForm.reset();
}

async function onEdit(eve){
    let EDIT_ID = eve.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)

    let EDIT_URL = `${Base_URL}/posts/${EDIT_ID}.json`

    try{
        let res = await MakeAPICall('GET',EDIT_URL,null)

        titleControl.value = res.title;
        bodyControl.value = res.body;
        userIdControl.value = res.userId;

        PostForm.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        })

        addBtn.classList.add('d-none');
        updateBtn.classList.remove('d-none');
    }
    catch(err){
        snackbar('error', 'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

async function onPostUpdate(){
    let UPDATE_ID = localStorage.getItem('EDIT_ID')

    let UPDATE_URL = `${Base_URL}/posts/${UPDATE_ID}.json`

    let UPDATE_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId : userIdControl.value,
        id: UPDATE_ID
    }

    try{
        let res = await MakeAPICall('PATCH',UPDATE_URL,UPDATE_OBJ)

        let col = document.getElementById(UPDATE_ID)
        col.querySelector('.card-header h3').innerHTML = UPDATE_OBJ.title;
        col.querySelector('.card-body p').innerHTML = UPDATE_OBJ.body;

        addBtn.classList.remove('d-none');
        updateBtn.classList.add('d-none');
        snackbar('Post Updated successfully !!!!!', 'success')

        PostForm.reset()
    }
    catch(err){
        snackbar('error', 'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

async function onDelete(eve){
    let DELETE_ID = eve.closest('.col-md-4').id

    let DELETE_URL = `${Base_URL}/posts/${DELETE_ID}.json`

    try{
    let getConfirm = await Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    })
    if(getConfirm.isConfirmed){
        let res = await MakeAPICall('DELETE',DELETE_URL,null)
        eve.closest('.col-md-4').remove()
        snackbar('Post Deleted successfully...','success');
    }
    }   
    catch(err){
        snackbar('error', 'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}








PostForm.addEventListener('submit', onPostSubmit);
updateBtn.addEventListener('click',onPostUpdate);