/*===== SHOW NAVBAR  =====*/ 
const showNavbar = (toggleId, navId, bodyId, headerId) =>{
    const toggle = document.getElementById(toggleId),
    nav = document.getElementById(navId),
    bodypd = document.getElementById(bodyId),
    headerpd = document.getElementById(headerId)

    // Validate that all variables exist
    if(toggle && nav && bodypd && headerpd){
        toggle.addEventListener('click', ()=>{
            // show navbar
            nav.classList.toggle('show')
            // change icon
            toggle.classList.toggle('bx-x')
            // add padding to body
            bodypd.classList.toggle('body-pd')
            // add padding to header
            headerpd.classList.toggle('body-pd')
        })
    }
}

showNavbar('header-toggle','nav-bar','body-pd','header')

/*===== LINK ACTIVE  =====*/ 
const linkColor = document.querySelectorAll('.nav__link')

function colorLink(){
    if(linkColor){
        linkColor.forEach(l=> l.classList.remove('active'))
        this.classList.add('active')
    }
}
linkColor.forEach(l=> l.addEventListener('click', colorLink))


function loadPage(event)
{
event.preventDefault();
 var link=$(event).attr('href')
  $.get(link, function(data){
    $('#maincontent').html(data);
  });
}

function logoutPage()
{
    // Clear the apikey cookie then let the server-side /logout handle the session
    document.cookie = 'apikey=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';
    window.location.assign('/logout');
}

function dismiss(e)
{
    var link=$("#dismissnotify").attr('href');
    event.preventDefault();
        $.ajax({
            type: "GET",
            url: link,
            success: function(data){
                $("#notifications").html("");
            }
        });

}
