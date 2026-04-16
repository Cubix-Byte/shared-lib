export interface LocationModel {
  name: string;
  location: PointModel;
}

export interface PointModel {
  type: string; // must be 'Point', need to find a place to force the type somewhere
  coordinates: [number, number]; // array of 2 values, longtitude then latitutde
}
