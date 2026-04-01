 var nameEQ = "apikey=";
    var ca = document.cookie.split(';');
    for(var i=0;i < ca.length;i++) {
        var c = ca[i];
        while (c.charAt(0)==' ') c = c.substring(1,c.length);
        if (c.indexOf(nameEQ) == 0)
        {
          var apikey=c.substring(nameEQ.length,c.length);
           $.post("/rest/loginrequest?apikey="+apikey,function(data){
          if(data.status==1 && data.role==1)
          {
          console.log("success");
          window.location.replace("/dashboard");
          }
          else if (data.status==1 && data.role==2)
          {
          }
          else{}
           });
           
        }
     }

$(document).ready(function(){ 
    $("#login").on("submit", function(event){
        event.preventDefault();
 
        var formValues= $(this).serialize();
         $('#signin').prop('disabled', true);
          $("#signin").html("Processing...");
          
 
        $.post("/rest/loginrequest", formValues, function(data){
            if(data.status==1) {
                document.cookie="apikey="+data.apikey;
                
                // Show success toast (even if redirecting quickly)
                if (typeof showToast === 'function') {
                    showToast('Welcome Back', 'Redirecting to your dashboard...', 'success');
                }
                
                setTimeout(() => {
                    window.location.replace("/dashboard");
                }, 800);
            }
            else if(data.status==0) {
                document.cookie="apikey="+data.apikey;
                window.location.replace("/profile");
            }
            else {
                if (typeof showToast === 'function') {
                    showToast('Login Failed', data.message || 'Invalid username or password', 'error');
                }
                $("#signin").html("Try Again");
                $('#signin').prop('disabled', false);
            }
        });
    });
});
