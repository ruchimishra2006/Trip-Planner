const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./Models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const wrapAsync = require("./utils/wrapAsync.js");
const{listingSchema} = require("./schema.js");
const { error } = require("console");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/projectfirst";
main()
  .then(() => {
    console.log("connected to Db");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

app.get("/", (req, res) => {
  res.send("hi , I am root");
});

const validateListing = (req, res, next) => {
  let {error} = listingSchema.validate(req.body);
   
   if(error){
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, result.error);
   }else{
    next();
   }
};

// Index Route
app.get("/listings", wrapAsync(async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
}));

// New Route
app.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

// Show Route
app.get("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) throw new ExpressError(404, "Listing not found");
  res.render("listings/show.ejs", { listing });
}));

// Create Route
app.post("/listings", Listing.validateListing, wrapAsync(async (req, res) => {
   
  // if(!req.body.listing){
  //   throw new ExpressError(400,"send valid data for listings")
  // }
  const newListing = new Listing(createfrom);
  // if(!newListing.title){
  //   throw new ExpressError(400, "title is missing!")
  // }
  // if(!newListing.description){
  //   throw new ExpressError(400, "title is description!")
  // }
  // if(!newListing.location){
  //   throw new ExpressError(400, "title is location!")
  // }
  // if(!newListing.price){
  //   throw new ExpressError(400, "title is price!")
  // }
  await newListing.save();
  console.log(newListing);
  res.redirect("/listings");
}));

// Edit Route
app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) throw new ExpressError(404, "Listing not found");
  res.render("listings/edit.ejs", { listing });
}));

// Update Route
app.put("/listings/:id",validateListing, wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body });
  res.redirect(`/listings/${id}`);
}));

// Delete Route
app.delete("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log("Deleted Listing:");
  console.log(deletedListing);
  res.redirect("/listings");
}));

// 404: koi bhi route match na ho (Express 4 aur 5 dono me chalta hai)
app.use((req, res, next) => {
  next(new ExpressError(404, "Page not found"));
});

// Error handler
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong!";

  // Galat ID (jaise /listings/abc) par Mongoose CastError deta hai
  if (err.name === "CastError") {
    statusCode = 404;
    message = "Listing not found";
  }

  // Server ki andar ki detail user ko mat dikhao
  if (statusCode === 500) {
    console.error(err);
    message = "Something went wrong on our side. Please try again.";
  }

  res.status(statusCode).render("error.ejs", { statusCode, message });
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log("Server is listening on port " + port);
});