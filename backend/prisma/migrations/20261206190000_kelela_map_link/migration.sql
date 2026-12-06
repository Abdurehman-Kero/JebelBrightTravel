-- The office map link searched for words ("Kelela Building Jemo 1 Addis Ababa"), and Google answers a search with whatever is near the visitor
-- (a phone in Jemo was shown "Hot and Cold Shower Service"). The place has a number of its own: this link opens "Kelela Building | ከለላ ህንፃ,
-- XP67+7PM, Addis Ababa" for everyone. Only the old starting value is replaced; a link the agency saved itself stays.
UPDATE "site_settings"
SET "mapUrl" = 'https://www.google.com/maps?cid=14762590680684977695'
WHERE "mapUrl" = 'https://www.google.com/maps/search/?api=1&query=Kelela+Building+Jemo+1+Addis+Ababa';
