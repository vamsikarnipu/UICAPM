using {my.company as my} from '../db/schema';
 
service Users {
    entity Persons as projection on my.Person;
}