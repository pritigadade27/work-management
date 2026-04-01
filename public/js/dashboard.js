setInterval(function()
{ 
    $.ajax({
      type:"GET",
      url:"/getTime",
      datatype:"json",
      success:function(data)
      {
          $('#date-time').html(new Date().toLocaleTimeString())
          if(data.message)
          {
            // console.log(data.message) 
             var message="<p>"+data.message+"<a id='dismissnotify' href='dismissnotify?id="+data.notifyid+ "' onclick='dismiss(this)'>  dismiss</a></p>"
            // console.log(message)
             $("#notifications").html(message);
          }
          else
          {
            $("#notifications").html("");
          }
      },
      error: function(error)
       {
       launch_toast("404","Reconnecting");
       }
    });
}, 7000)

function launch_toast(title,msg) {
    var x = document.getElementById("toast")
    x.className = "show";
    $('#toast_title').html(title)
    $('#toast_message').html(msg)
    setTimeout(function(){ x.className = x.className.replace("show", ""); }, 6000);
}



// Prints current date in the dashboard
function getDate()
{
   var tdate = new Date();
   var dd = tdate.getDate(); //yields day
   var MM = tdate.getMonth(); //yields month
   var yyyy = tdate.getFullYear(); //yields year
   var currentDate= dd + "/" +( MM+1)+"/"+yyyy;
   //console.log(currentDate)
   $('#today').html(currentDate)
}
$(function() {
    $(document).ready(function() {
        getDate();
    });
})

function loadTask(id)
{
  $.ajax({
    type: "GET",
    url: "/rest/viewtask/"+id,
    data: { },
    success: function(data){
        $('#maincontent').html(data);
    }
});
}

