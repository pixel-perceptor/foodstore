const d = document;
let nameUser = d.querySelector("#nombre-usuario");
let nameInput = d.querySelector('#nombre-cliente');
let apellidoInput = d.querySelector('#apellido-cliente');
let emailInput = d.querySelector('#email-cliente');
let celularInput = d.querySelector('#celular-cliente');
let direccionInput = d.querySelector('#direccion-cliente');
let direccion2Input = d.querySelector('#direccion2-cliente');
let descripcionCliInput = d.querySelector('#descripcion-cliente');
let btnCreate = d.querySelector('.btn-create');
let clienteUpdate;


let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.rol
};
//evento para el boton del logout
btnLogout.addEventListener("click", () =>{
    localStorage.removeItem("userLogin");
    location.href = "../login.html";
});
//evento para el navegador
btnCreate.addEventListener('click', () =>{
    //alert("producto :"+ nameInput.value );
    let dataCliente = getDataCliente();
    sendDataCliente(dataCliente)
});

d.addEventListener("DOMContentLoaded", ()=>{   
    getUser(); 
    clienteUpdate = JSON.parse(localStorage.getItem("clientesEdit"));
    if(clienteUpdate != null){
        updateDataCliente();
        
    }
});

let getDataCliente = () => {
    //validar formulario
    let clientes;   
    if (nameInput.value && apellidoInput.value && emailInput.value && celularInput.value && direccionInput.value && direccion2Input.value && descripcionCliInput.value) {
        clientes = {
            nombre: nameInput.value,
            apellido: apellidoInput.value,
            email: emailInput.value,
            celular: celularInput.value,
            direccion: direccionInput.value,
            direccion2: direccion2Input.value,
            descripcion:descripcionCliInput.value
        }
        nameInput.value=""
        apellidoInput.value=""
        emailInput.value=""
        celularInput.value=""
        direccionInput.value=""
        direccion2Input.value=""
        descripcionCliInput.value=""
        
        console.log(clientes);
    }else{
        alert("todos los campos son obligatorios");
    }

    return clientes;
}; 

let sendDataCliente = async (data)=>{
    let url = "http://localhost/backend-apicrud/index.php?url=clientes";
    try {
        let respuesta = await fetch(url,{
            method: "POST",
            headers: {
                "Content-Type" : "application/json"
            },
            body: JSON.stringify(data)
        });
        if (respuesta.status === 406) {
            alert("Los datos enviados no son admitidos");
        }else{
            let mensaje = await respuesta.json();
            alert(mensaje.message);
            // location.href = "../listado-pro.html";
        }
    } catch (error) {
        console.log(error);
    }
}

let updateDataCliente = ()=>{
    //agregar datos a editar en los campos del formulario
        nameInput.value=clienteUpdate.nombre
        apellidoInput.value=clienteUpdate.apellido
        emailInput.value=clienteUpdate.email
        celularInput.value=clienteUpdate.celular
        direccionInput.value=clienteUpdate.direccion
        direccion2Input.value=clienteUpdate.direccion2
        descripcionCliInput.value=clienteUpdate.descripcion
    let clientes;
    //alternar el boton de crear y editar
    let btnEdit = d.querySelector(".btn-update");
    btnCreate.classList.toggle("d-none");
    btnEdit.classList.toggle("d-none");
    //agregar evento al boton editar
    btnEdit.addEventListener("click",()=>{
        clientes = {
            id: clienteUpdate.id_cliente,
            nombre: nameInput.value,
            apellido: apellidoInput.value,
            email: emailInput.value,
            celular: celularInput.value,
            direccion: direccionInput.value,
            direccion2: direccion2Input.value,
            descripcion: descripcionCliInput.value
        }
        //borrar info de localStorage
        localStorage.removeItem("clientesEdit");
        //pasar los datos del producto a la funcion
        sendUpdateCliente(clientes);

    });

};
let sendUpdateCliente = async ( pro )=>{
    let url = "http://localhost/backend-apicrud/index.php?url=clientes";
    try {
        let respuesta = await fetch(url,{
            method: "PUT",
            headers: {
                "Content-Type" : "application/json"
            },
            body: JSON.stringify(pro)
        });
        if (respuesta.status === 406) {
            alert("Los datos enviados no son admitidos");
        }else{
            let mensaje = await respuesta.json();
            alert(mensaje.message);
            location.href = "../listado-clientes.html";
        }
    } catch (error) {
        console.log(error);
    }
}

