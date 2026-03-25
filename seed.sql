INSERT INTO "User"(id, username, email, "createdAt")
VALUES
('u1','Alice','alice@test.com', NOW()-interval '8 days'),
('u2','Bob','bob@test.com', NOW()-interval '7 days'),
('u3','Charlie','charlie@test.com', NOW()-interval '6 days'),
('u4','Diana','diana@test.com', NOW()-interval '5 days'),
('u5','Eve','eve@test.com', NOW()-interval '4 days'),
('u6','Frank','frank@test.com', NOW()-interval '3 days'),
('u7','Grace','grace@test.com', NOW()-interval '2 days'),
('u8','Henry','henry@test.com', NOW()-interval '1 day')
ON CONFLICT DO NOTHING;

INSERT INTO "Server"(id,name)
VALUES
('s1','Music Lab'),
('s2','Game Dev'),
('s3','Design Hub')
ON CONFLICT DO NOTHING;

INSERT INTO "ServerRole"(id,"userId","serverId",role)
VALUES
('r1','u1','s1','admin'),
('r2','u2','s1','user'),
('r3','u3','s2','admin'),
('r4','u4','s2','user'),
('r5','u5','s3','admin'),
('r6','u6','s3','user')
ON CONFLICT DO NOTHING;

INSERT INTO "Channel"(id,name,"serverId",type)
VALUES
('c1','general','s1','text'),
('c2','music','s1','text'),
('c3','general','s2','text'),
('c4','dev','s2','text'),
('c5','general','s3','text'),
('c6','design','s3','text'),
('c7',NULL,NULL,'dm')
ON CONFLICT DO NOTHING;

INSERT INTO "Request"(id,"senderId","receiverId",status,"createdAt","updatedAt")
VALUES
('fr1','u1','u2','accepted',NOW()-interval '5 days', NOW()-interval '5 days'),
('fr2','u3','u4','pending',NOW()-interval '2 days', NOW()-interval '2 days'),
('fr3','u5','u6','cancelled',NOW()-interval '1 day', NOW()-interval '1 day')
ON CONFLICT DO NOTHING;

INSERT INTO "Message"(id,text,"userId","channelId","createdAt")
SELECT
'msg'||gs,
'Message #'||gs,
(ARRAY['u1','u2','u3','u4','u5','u6','u7','u8'])[floor(random()*8)+1],
(ARRAY['c1','c2','c3','c4','c5','c6','c7'])[floor(random()*7)+1],
NOW() - (floor(random()*20) || ' days')::interval
FROM generate_series(1,250) gs
ON CONFLICT DO NOTHING;
