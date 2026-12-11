return {
    big = 4,
    title = '第4大关：三顾茅庐',
    bgm = 'bgm/slow_1.ogg',
    story = '刘备暂居新野，水镜先生推荐卧龙凤雏。刘备三顾茅庐，终于请得诸葛亮出山。',
    smalls = {
      {
        sub = '第1小关：江夏反贼',
        story = '刘备在新野驻扎后，前往荆州（襄阳）拜见刘表。刘表在宫殿中委托刘备去平定流窜的叛军。',
        player = {'刘备', '关羽', '张飞', '赵云', '简雍'},
        enemies = {'张武', '陈孙', '山贼', '弓手', '枪兵'},
        enemyStats = {
          ['张武'] = {level=1, top=2, bottom=2, left=3, right=3},
          ['山贼'] = {level=1, top=1, bottom=2, left=3, right=1},
          ['弓手'] = {level=1, top=1, bottom=2, left=3, right=1},
          ['枪兵'] = {level=1, top=4, bottom=5, left=4, right=5},
          ['陈孙'] = {level=1, top=3, bottom=4, left=5, right=3},
        },
      },
      {
        sub = '第2小关：杀出重围',
        story = '刘备把抢来的那匹的卢马送给刘表，以表忠心。刘表听信蒯越“此马妨主”的劝说，又把马退还给了刘备。\n\n蔡瑁、蒯越在襄阳宴会上企图暗杀刘备，刘备骑着这匹的卢马逃出城外，在绝境中一跃飞过数丈宽的檀溪，逃到了水镜先生（司马徽）的庄园。水镜先生道：“伏龙、凤雏，两人得一，可安天下。”',
        player = {'刘备', '赵云', '护卫', '护卫', '护卫'},
        enemies = {'蔡瑁', '蒯越', '伏兵', '步兵', '弓手'},
        enemyStats = {
          ['伏兵'] = {level=1, top=4, bottom=4, left=6, right=4},
          ['步兵'] = {level=1, top=3, bottom=4, left=5, right=5},
          ['弓手'] = {level=1, top=2, bottom=4, left=2, right=3},
        },
      },
      {
        sub = '第3小关：徐庶樊城',
        story = '徐庶助刘备守樊城，大破来犯曹军。',
        player = {'刘备', '关羽', '张飞', '赵云', '徐庶'},
        enemies = {'先锋', '步兵', '弓手', '骑兵', '枪兵'},
        enemyStats = {
          ['先锋'] = {level=1, top=4, bottom=3, left=5, right=4},
          ['步兵'] = {level=1, top=3, bottom=3, left=4, right=3},
          ['弓手'] = {level=1, top=2, bottom=3, left=1, right=1},
          ['骑兵'] = {level=1, top=2, bottom=2, left=2, right=4},
          ['枪兵'] = {level=1, top=5, bottom=6, left=5, right=5},
        },
      },
      {
        sub = '第4小关：八门金锁阵',
        story = '曹仁布下八门金锁阵，徐庶指引刘备破阵。',
        player = {'刘备', '关羽', '张飞', '赵云', '徐庶'},
        enemies = {'曹仁', '守军', '步兵', '弓手', '枪兵'},
        enemyStats = {
          ['守军'] = {level=1, top=3, bottom=1, left=3, right=3},
          ['步兵'] = {level=1, top=3, bottom=3, left=4, right=3},
          ['弓手'] = {level=1, top=2, bottom=3, left=1, right=1},
          ['枪兵'] = {level=1, top=5, bottom=6, left=5, right=5},
        },
      },
    }
}
