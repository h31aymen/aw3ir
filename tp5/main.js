var app, bonus;
const APIKEY= "3dad13d678824157bae4288512146241"
window.onload = function () {
  app = new Vue({
    el: "#weatherApp", // cible l'élement HTML où nous pourrons utiliser toutes les variables ci-dessous
    data: {
      // sera utilisé comme indicateur de chargement de l'application
      loaded: false,

      // cityName, variable utilisé dans le formulaire via v-model
      formCityName: "",

      message: "WebApp Loaded.",
      messageForm: "",

      // liste des villes saisies, initialiser avec Paris
      cityList: [
        {
          name: "Paris",
        },
      ],

      // cityWeather contiendra les données météo reçus par openWeatherMap
      cityWeather: null,

      // indicateur de chargement
      cityWeatherLoading: false,
    },

    // 'mounted' est exécuté une fois l'application VUE totalement disponible
    // Plus d'info. sur le cycle de vie d'une app VUE :
    // https://vuejs.org/v2/guide/instance.html#Lifecycle-Diagram
    mounted: function () {
      this.loaded = true;
      this.readData();
    },

    // ici, on définit les methodes qui vont traiter les données décrites dans DATA
    methods: {
      readData: function (event) {
        console.log(
          "JSON.stringify(this.cityList)",
          JSON.stringify(this.cityList)
        ); // va afficher la liste des villes
        // JSON.stringify permet transfomer une liste en chaine de caractère

        console.log("this.loaded:", this.loaded); // va afficher 'this.loaded: true'
      },
      addCity: function (event) {
        event.preventDefault(); // pour ne pas recharger la page à la soumission du formulaire

        console.log("formCityName:", this.formCityName);
        if(this.isCityExist(this.formCityName)){
          this.messageForm = 'existe déjà';
        }else{
          this.cityList.push({name: this.formCityName})
          this.messageForm=""
          this.formCityName = "";
        }
      },
      remove: function (_city) {
        this.cityList.find((it, ind)=>{
          if(it.name.toUpperCase()==_city.name.toUpperCase()){
            this.cityList.splice(ind, 1)
            return true;
          }
        })
      },
      meteo : function (_city){
        
        // if (navigator.geolocation) {navigator.geolocation.getCurrentPosition(pos=>{
        //   var lon= pos.coords.longitude;
        //   var lat= pos.coords.latitude;
        // }, null);
        // }else {console.log("Location not supported")}
        console.log(_city)
        this.cityWeatherLoading = true;
        // appel AJAX avec fetch
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=48.8566&lon=2.3522&appid=${APIKEY}`)
          .then(function(response) {
            return response.json();
          })
          .then(function(json) {
            app.cityWeatherLoading = false;
            if(json.cod == 200){
                // on met la réponse du webservice dans la variable cityWeather
                app.cityWeather = json;
                app.message = null;
            }else{
                app.cityWeather = null;
                app.message = 'Météo introuvable pour ' + _city
                                + ' (' + json.message+ ')';
            }
          });
      },
      isCityExist: function (_cityName){
        return this.cityList.filter(item => item.name.toUpperCase() == _cityName.toUpperCase()).length>0
      }
    },
    computed: {
      cityWheaterDate: function () {
        if (this.cityWeather !== null) {
          var date = new Date(this.cityWeather.dt * 1000);

          // ici l'operateur ternaire pour tester si les minutes sont < à 10
          // pour y ajouter un 0
          // 9 minutes deviendra 09
          // 11 restera 11
          var minutes =
            date.getMinutes() < 10
              ? "0" + date.getMinutes()
              : date.getMinutes();
          return date.getHours() + ":" + minutes;
        } else {
          return "";
        }
      },
      cityWheaterSunrise: function () {
        if (this.cityWeather !== null) {
          var date = new Date(this.cityWeather.sys.sunrise * 1000);
          var minutes =
            date.getMinutes() < 10
              ? "0" + date.getMinutes()
              : date.getMinutes();
          return date.getHours() + ":" + minutes;
        } else {
          return "";
        }
      },
      cityWheaterSunset: function () {
        if (this.cityWeather !== null) {
          var date = new Date(this.cityWeather.sys.sunset * 1000);
          var minutes =
            date.getMinutes() < 10
              ? "0" + date.getMinutes()
              : date.getMinutes();
          return date.getHours() + ":" + minutes;
        } else {
          return "";
        }
      },
      // calcul de la zone d'affichage de la carte openstreetmap
      openStreetMapArea: function () {
        if (this.cityWeather !== null) {
          // Définir un facteur d’échelle selon le zoom (plus zoomé → bbox plus petite)
          const zoom = 8;
          const delta = 0.05 / Math.pow(2, zoom - 10);

          const bboxEdges = {
            south: this.cityWeather.coord.lat - delta,
            north: this.cityWeather.coord.lat + delta,
            west: this.cityWeather.coord.lon - delta,
            east: this.cityWeather.coord.lon + delta,
          };

          return `${bboxEdges.west}%2C${bboxEdges.south}%2C${bboxEdges.east}%2C${bboxEdges.north}`;
        } else {
          return "";
        }
      },
    },
  });
  bonus= new Vue({
    el: "#bonus",
    data: {
      gotMap: false,
      iframeSrc:"",
      message_error:"",
    },
    methods:{
      getLocation: function () {
        this.gotMap= false
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
          position=>{
            const zoom = 5;
            const delta = 0.05 / Math.pow(2, zoom - 10);
            this.gotMap=true
            const bboxEdges = {
              south: position.coords.latitude - delta,
              north: position.coords.latitude + delta,
              west: position.coords.longitude - delta,
              east: position.coords.longitude + delta,
            };

            const bbox = `${bboxEdges.west}%2C${bboxEdges.south}%2C${bboxEdges.east}%2C${bboxEdges.north}`;
            this.iframeSrc= `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${position.coords.latitude}%2C${position.coords.longitude}`;
          }, error=>{
            switch (error.code) {
              case error.PERMISSION_DENIED:
                this.message_error =
                  "User denied the request for Geolocation.";
                break;
              case error.POSITION_UNAVAILABLE:
                this.message_error =
                  "Location information is unavailable.";
                break;
              case error.TIMEOUT:
                this.message_error =
                  "The request to get user location timed out.";
                break;
              case error.UNKNOWN_ERROR:
                this.message_error = "An unknown error occurred.";
                break;
            }
          });

        } else {
          this.message_error="User is not activating location";
        }
      },
    },
  });
};