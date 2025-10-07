namespace my.company;
 
entity Person {
    key ohrId   : String(20);   // Primary Key
    firstName   : String(100);
    lastName    : String(100);
    email       : String(150);
    age         : Integer;
}