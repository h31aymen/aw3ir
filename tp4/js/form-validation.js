import {getLocation} from './gps.js'
import {contactStore} from './store.js'

const birthday = document.getElementById("birthday")
const emailField= document.getElementById("email")
const textFields= document.querySelectorAll("[type='text']");
const counters= document.querySelectorAll(".length")
const buttonGPS= document.querySelector("form button");
const nowTimestamp = Date.now();
const buttonReset= document.querySelector("#data-table button")

document.getElementsByTagName("form")[0].addEventListener("submit", (ev)=>{
  var formInvalid = null;
  let note=""
  
  if (!validateEmail(emailField.value)){
    note+="<div>Email Not Valid</div>"; 
    formInvalid= true
  }
  if(!compareDate(birthday.value, nowTimestamp)){
    note+="<div>Birthday Not Valid</div>";
    formInvalid = true 
  }
  textFields.forEach((e)=>{
    if(e.value.length<=5){
      note+="<div>Text Field Not Valid</div>";
      formInvalid = true
    }
  })
  ev.preventDefault();
  if(formInvalid && note!=""){
    document.querySelector("#myModal h5").innerHTML="Form Wrongly Submitted"
    document.querySelector(".modal-body").innerHTML= note
  }else{
    document.querySelector("#myModal h5").innerHTML= `Bienvenue ${textFields[1].value}`
    const addr= textFields[2].value.split(",").at(-1).trim();
    document.querySelector(".modal-body").innerHTML= `<p>Vous etes né le ${birthday.value} et vous habitez <a  href="http://maps.google.com/maps?q=${addr}" target="_blank">${textFields[2].value}</a></p>`     
    console.log(birthday.value)

    contactStore.add(textFields[0].value, textFields[1].value, birthday.value, textFields[2].value, emailField.value)
  }
  var myModal = new bootstrap.Modal(document.getElementById("myModal"));
  myModal.show();
})

buttonReset.onclick= (e)=>{
  e.preventDefault();
  contactStore.reset();
  // displayContactList();
  location.reload()
}


buttonGPS.addEventListener("click", (e)=>{
  getLocation()
  e.preventDefault()
})

document.querySelectorAll("input:not([type='submit'])").forEach((ele, ind)=>{
  ele.addEventListener("input",(e)=>{
    counters[ind].innerHTML= e.target.value.length+" car";
})})


function validateEmail(email) {
  const re =
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email).toLowerCase());
}

function displayContactList() {
  const contactList = contactStore.getList()
  const  tableContent= document.getElementById("data-table")
  const tableContentTbody= tableContent.querySelector("#data-table tbody");
  if(contactList.length!=0){
    tableContent.style.display="block"
    tableContentTbody.innerHTML=""
    for (const contact of contactList) {
      tableContentTbody.innerHTML += `<tr>
        <td>${contact.name}</td>
        <td> ${contact.firstname} </td>
        <td>${contact.date}</td>
        <td><a href="#">${contact.adress}</a></td>
        <td><a href="#">${contact.mail}</a></td> 
        <tr>
        `;
    }
  }else{
    tableContentTbody.innerHTML="<h3 style='text-align:center'>Table is empty, No data</h3>"
  }

}
window.onload = function () {
  // ce code est exécuter une fois que toute la page est téléchargée par le navigateur
  // voir plus : https://www.w3schools.com/js/js_htmldom.asp
  console.log("DOM ready!");
  displayContactList();
};


document.getElementById("ok").onclick=(e)=>{
  e.preventDefault()
  displayContactList()
}


function verifydate(e) {
  if(compareDate(e.target.value, nowTimestamp)){
    e.target.nextElementSibling.style.display="inline"
  }
  else preventDefaulting(e)
}

function compareDate(date1, date2){
  return new Date(date1).getTime() < date2
}


function preventDefaulting(event) {
  event.target.nextElementSibling.style.display="none"
}







