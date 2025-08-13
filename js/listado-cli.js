let tableCli = document.querySelector("#table-clientes > tbody");
let searchInput = document.querySelector("#search-input");
let nameUser = document.querySelector("#nombre-usuario");
let btnLogout = document.querySelector("#btnLogout");
//funcion para poner el nombre del usuario
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.rol
};
//evento para el boton del logout
btnLogout.addEventListener("click", () =>{
    localStorage.removeItem("userLogin");
    location.href = "../login.html";
});

//evento para probar el campo de buscar
searchInput.addEventListener("keyup", ()=>{
    //console.log(searchInput.value);
   searchCliTable();
});
//evento para el navegador
document.addEventListener("DOMContentLoaded", ()=>{
   getTablaCliente();
    getUser();
});
//funcion para traer los datos de la BD a la tabla
let getTablaCliente = async ()=>{
    let url = "http://localhost/backend-apicrud/index.php?url=clientes"
    try {
        let respuesta = await fetch(url,{
            method: "GET",
            headers:{
                "Content-Type" : "application/json"
            }
        })

        if (respuesta.status==204){
            console.log("No hay datos en la BD")
        }else{
            let TablaCliente = await respuesta.json()
            console.log(TablaCliente)
             localStorage.setItem("datosTablaCli", JSON.stringify(TablaCliente))
             TablaCliente.forEach((dato, i)=>{
                let row = document.createElement("tr");
                row.innerHTML = `
                    <td> ${i+1} </td>
                    <td> ${dato.nombre} </td>
                    <td> ${dato.apellido} </td>
                    <td> ${dato.email} </td>
                    <td> ${dato.celular} </td>
                    <td> ${dato.direccion}</td>
                    <td>
                    <button id="btn-edit" onclick="editDataCli(${i})" class="btn btn-sm btn-warning btn-edit" type="button"data-id="2"><i class="fas fa-edit"></i>
                    </button>
                    <button id="btn-delete" onclick="deleteDataCli(${i})" type="button" class="btn btn-sm btn-danger btn-delete" data-id="2"><i class="fas fa-trash"></i>
                    </button>
                    <button class="btn btn-sm btn-info btn-view" data-id="2"><i class="fas fa-eye"></i>
                    </button>                        
                    </td>
                `;
                tableCli.appendChild(row);
            });

        }    
        
    } catch (error) {
        console.log(error);
    }
}
let editDataCli = ( pos )=>{
    let cliente = [];
    let clientesSave = JSON.parse(localStorage.getItem("datosTablaCli"));
    if (clientesSave != null) {
        cliente = clientesSave;
    }
    let singleCliente = cliente[pos];
    //console.log(singleProduct);
    localStorage.setItem("clientesEdit", JSON.stringify(singleCliente));
    localStorage.removeItem("datosTablaCli");
    location.href = "../crear-cliente.html"
}

let deleteDataCli = ( pos )=>{
    let cliente = [];
    let clienteSave = JSON.parse(localStorage.getItem("datosTablaCli"));
    if (clienteSave != null) {
        cliente = clienteSave;
    }
    let singleCliente = cliente[pos];
    //console.log( "Producto a eliminar: "+singleProduct.nombre );
    let IDCliente = {
        id: singleCliente.id_cliente
    }
    let confirmar = confirm(`¿Deseas eliminar ${singleCliente.nombre} ?`);
    if (confirmar) {
        //llamar la funcion para realziar la peticion
        sendDeleteCliente( IDCliente );
    }
}

let sendDeleteCliente = async ( id )=>{
    let url = "http://localhost/backend-apicrud/index.php?url=clientes";
    try {
        let respuesta = await fetch(url,{
            method: "DELETE",
            headers: {
                "Content-Type" : "application/json"
            },
            body: JSON.stringify(id)
        });
        if (respuesta.status === 406) {
            alert("El ID enviado no fue admitido");
        }else{
            let mensaje = await respuesta.json();
            alert(mensaje.message);
            location.reload();
        }
    } catch (error) {
        console.log(error);
    }
}
//funcion para quitar productos de la tabla
let clearDataCli = ()=>{
    let rowTable = document.querySelectorAll("#table-clientes > tbody > tr");
    //console.log(rowTable);
    rowTable.forEach((row)=>{
        row.remove();
    });
};

//funcion para buscar un product de la tabla
let searchCliTable = ()=>{
    let cliente = [];
    let clienteSave = JSON.parse(localStorage.getItem("datosTablaCli"));
    if (clienteSave != null) {
        cliente = clienteSave;
    }

    //console.log(products);
    //obtener lo escrito en campo de texto
    let textSearch = searchInput.value.toLowerCase();
    //console.log(textSearch);
    clearDataCli();
    let i = 0;
    for (let pro of cliente) {
        //comprobar coincidencia de los productos
        if ( pro.nombre.toLowerCase().indexOf(textSearch) != -1) {
            console.log("encontre algo");
            let row = document.createElement("tr");
                row.innerHTML = `
                    <td> ${i++} </td>
                    <td> ${pro.nombre} </td>
                    <td> ${pro.apellido} </td>
                    <td> ${pro.email} </td>
                    <td> ${pro.celular} </td>
                    <td> ${pro.direccion}</td>
                    <td>
                       <button id="btn-edit" onclick="editDataCli(${i})" class="btn btn-sm btn-warning btn-edit" type="button"data-id="2"><i class="fas fa-edit"></i>
                    </button>
                    <button id="btn-delete" onclick="deleteDataCli(${i})" type="button" class="btn btn-sm btn-danger btn-delete" data-id="2"><i class="fas fa-trash"></i>
                    </button>
                    <button class="btn btn-sm btn-info btn-view" data-id="2"><i class="fas fa-eye"></i>
                    </button> 
                    </td>
                `;
                tableCli.appendChild(row);
        }
    }

};