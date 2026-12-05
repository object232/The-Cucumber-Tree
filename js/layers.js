function payCucumberUpgrade() {
    if (!hasMilestone("m", 1)) {
        player[this.layer].points = player[this.layer].points.sub(tmp[this.layer].upgrades[this.id].cost)
    }
}

function cucumberUpgradeCanAfford(id) {
    return function() {
        return player.c.points.gte(tmp.c.upgrades[id].cost)
    }
}

function originUpgradeCanAfford(id) {
    return function() {
        return player.o.points.gte(tmp.o.upgrades[id].cost)
    }
}

function getOriginBuyableCost(cost) {
    if (hasUpgrade("t", 13)) cost = cost.div(1e6)
    if (hasUpgrade("t", 15)) cost = cost.div("1e20")
    return cost
}

function getSapphireDimensionMultiplier() {
    return Decimal.pow(10, player.t.sapphires.times(10))
}

function getStarGemGainMultiplier() {
    let mult = new Decimal(1)
    if (hasUpgrade("star", 11)) {
        mult = mult.times(player.star.points).times(player.star.starFragments).times("1e250")
    }
    if (hasUpgrade("star", 12)) mult = mult.times("1.11e333")
    if (hasUpgrade("star", 13)) mult = mult.times("1.11e334")
    if (hasUpgrade("star", 14)) mult = mult.times("1.11e335")
    if (hasUpgrade("star", 15)) mult = mult.times("1e404")
    return mult
}

function multiplyDecimalPolynomials(a, b) {
    let result = Array.from({ length: a.length + b.length - 1 }, () => new Decimal(0))
    for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < b.length; j++) {
            result[i + j] = result[i + j].add(a[i].times(b[j]))
        }
    }
    return result
}

function integrateDecimalPolynomial(start, rate) {
    let result = [new Decimal(start)]
    for (let i = 0; i < rate.length; i++) {
        result.push(rate[i].div(i + 1))
    }
    return result
}

function evaluateDecimalPolynomial(polynomial, value) {
    let result = new Decimal(0)
    for (let i = polynomial.length - 1; i >= 0; i--) {
        result = result.times(value).add(polynomial[i])
    }
    return result
}

function createIonBlockClickable(position) {
    return {
        wrapperStyle: {
            margin: "0",
            width: "64px",
            height: "64px",
        },
        display() {
            return String(position + 1)
        },
        unlocked() {
            return hasUpgrade("ion", 22)
        },
        canClick() {
            return hasUpgrade("ion", 22) && player.ion.activeBlock === position
        },
        onClick() {
            player.ion.blockClicks = player.ion.blockClicks.add(1)
            let blockGain = hasUpgrade("ion", 23) ? player.ion.blockClicks : new Decimal(1)
            if (hasUpgrade("ion", 24)) {
                blockGain = blockGain.times(player.ion.pureIons.times(100))
                if (Math.random() < 0.1) {
                    player.ion.pureIonsPerSecond = player.ion.pureIonsPerSecond.add(1)
                }
            }
            if (hasUpgrade("ion", 31)) {
                blockGain = blockGain.times(player.ion.pureIons.times(222))
            }
            player.ion.blocks = player.ion.blocks.add(blockGain)
            let nextPosition = Math.floor(Math.random() * 8)
            if (nextPosition >= position) nextPosition++
            player.ion.activeBlock = nextPosition
        },
        style() {
            return {
                width: "64px",
                height: "64px",
                minWidth: "64px",
                minHeight: "64px",
                boxSizing: "border-box",
                borderRadius: "0",
                padding: "0",
                color: "#ffffff",
                background: player.ion.activeBlock === position
                    ? "linear-gradient(135deg, #00008b, #87cefa)"
                    : "#333333",
                border: "2px solid #777777",
            }
        },
    }
}

function payOriginUpgrade() {
    if (!hasMilestone("t", 6)) {
        player[this.layer].points = player[this.layer].points.sub(tmp[this.layer].upgrades[this.id].cost)
    }
}

function buyMaxGeometricBuyable(layer, id, growthRate) {
    let points = player[layer].points
    let amount = getBuyableAmount(layer, id)
    let nextCost = layers[layer].buyables[id].cost(amount)
    if (points.lt(nextCost)) return

    let bought = points.times(growthRate - 1).div(nextCost).add(1).log(growthRate).floor()
    if (bought.lte(0)) return

    let totalCostFor = count => nextCost.mul(Decimal.pow(growthRate, count).sub(1)).div(growthRate - 1)
    let totalCost = totalCostFor(bought)
    while (totalCost.gt(points)) {
        let fewerBought = bought.sub(1)
        if (fewerBought.gte(bought)) return
        bought = fewerBought
        totalCost = totalCostFor(bought)
    }

    let nextTotalCost = totalCostFor(bought.add(1))
    while (nextTotalCost.lte(points)) {
        let moreBought = bought.add(1)
        if (moreBought.lte(bought)) break
        bought = moreBought
        totalCost = nextTotalCost
        nextTotalCost = totalCostFor(bought.add(1))
    }

    player[layer].points = points.sub(totalCost)
    setBuyableAmount(layer, id, amount.add(bought))
}

addLayer("c", {
    name: "cucumber", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "C", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }
    },
    mid:{
"m": {
distance: 100,
color: "#ffffff",
},
    },
    color: "#4BDC13",
    requires: new Decimal(10), // Can be a function that takes requirement increases into account
    resource: "cucumber points", // Name of prestige currency
    baseResource: "points", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult(){
    let mult = new Decimal(1)// Calculate the multiplier for main currency from bonuses
if (hasUpgrade('c',13)) {
    let logBase = hasUpgrade('m', 12) ? 3.5 : 10
    mult = mult.times(new Decimal(1)).add(player.points.add(1).log(logBase))
}
    mult = mult.times(buyableEffect('c', 11))
    mult = mult.times(buyableEffect('c', 13))
if (hasMilestone('m', 0)) mult = mult.times(1.7)
if (hasMilestone('m', 1)) mult = mult.times(1.5)
if (hasMilestone('u', 1)) mult = mult.times(1000)
if (hasMilestone('u', 2)) mult = mult.times(10000)
if (hasMilestone('u', 3)) mult = mult.times(1000000)
if (hasMilestone('i', 0)) mult = mult.times(10000)
if (hasMilestone('i', 1)) mult = mult.times(1000000)
if (hasMilestone('i', 2)) mult = mult.times(1e45)
if (hasMilestone('i', 3)) mult = mult.times(1e45)
if (hasMilestone('i', 4)) mult = mult.times(1e100)
if (hasMilestone('i', 5)) mult = mult.times(1e100)
if (hasMilestone('i', 6)) mult = mult.times(1e100)
if (hasUpgrade('m', 15)) mult = mult.times(225000)
if (hasUpgrade('i', 11)) mult = mult.times(1e222)
if (hasUpgrade('m', 22)) mult = mult.times(1000000)
if (hasUpgrade('u', 11)) mult = mult.times(1000000)
if (hasUpgrade('u', 12)) mult = mult.times(10000000)
if (hasUpgrade('u', 15)) mult = mult.times(2.22e22)
if (hasUpgrade('u', 23)) mult = mult.times(1e45)
if (hasUpgrade('u', 22)) mult = mult.times(1e33)
if (hasUpgrade('c', 31)) mult = mult.times(1e10)
if (hasUpgrade('c', 32)) mult = mult.times(2e11)
if (hasUpgrade('c', 41)) mult = mult.times(6e15)
if (hasMilestone('t', 0)) mult = mult.times("1e20")
    mult = mult.times(buyableEffect('c', 15))
    mult = mult.times(buyableEffect('c', 16))
    if (hasUpgrade("i", 11)) {
        let exponent = hasUpgrade("t", 34) ? 250000 : hasUpgrade("t", 33) ? 50000 : hasUpgrade("t", 32) ? 12500 : hasUpgrade("t", 31) ? 5000 : hasUpgrade("t", 15) ? 2900 : hasUpgrade("t", 13) ? 2000 : hasUpgrade("i", 13) ? 300 : hasUpgrade("i", 12) ? 200 : 150
        mult = mult.times(player.i.timeSpaceParticles.max(1).pow(exponent))
    }
    return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "c", description: "C: Reset for cucumber points", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    resetsNothing() { return hasUpgrade("t", 25) },
    doReset(resettingLayer) {
        if (layers[resettingLayer].row > this.row) {
            let keepMoneyUnlock = resettingLayer !== "i" && hasUpgrade(this.layer, 21)
            let keepUpgrade41 = resettingLayer !== "i" && hasUpgrade(this.layer, 41)
            layerDataReset(this.layer)
            if (keepMoneyUnlock) player[this.layer].upgrades.push(21)
            if (keepUpgrade41) player[this.layer].upgrades.push(41)
        }
    },
    autoUpgrade() { return hasMilestone("m", 2) },
    automate() {
        if (hasMilestone("m", 4)) buyMaxBuyable(this.layer, 11)
        if (hasMilestone("u", 1)) buyMaxBuyable(this.layer, 12)
        if (hasMilestone("u", 2)) buyMaxBuyable(this.layer, 13)
        if (hasMilestone("u", 3)) buyMaxBuyable(this.layer, 14)
        if (hasMilestone("u", 4)) {
            buyMaxBuyable(this.layer, 15)
            buyMaxBuyable(this.layer, 16)
        }
    },
    passiveGeneration() {
        if (hasMilestone("t", 0)) return 1e48
        return hasMilestone("u", 0) || hasMilestone("i", 0) ? 1 : 0
    },
    layerShown(){return true},
    infoboxes: {
    lore: {
        title: "声明",
        body() { return "由于本游戏为随便乱做的，所以未做任何平衡" },
    },
},
    upgrades:{
	  11: {
title: "双倍黄瓜",
    description: "点数获取翻倍",
    cost: new Decimal(1),
    canAfford: cucumberUpgradeCanAfford(11),
    pay: payCucumberUpgrade,
    style() {
	  return hasUpgrade("t", 11)
	      ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
	      : {}
    },
    unlocked(){return true},
},
       12: {
title: "黄瓜乱世",
description(){
    let logBase = hasUpgrade('m', 11) ? 2 : 5
    let mult = new Decimal(1).add(player.c.points.add(1).log(logBase))
    return "根据黄瓜数量提升点数获取<br>当前倍率：x"+format(mult)
},
    unlocked(){return hasUpgrade('c', 11)},
    cost: new Decimal(3),
    canAfford: cucumberUpgradeCanAfford(12),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 12)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
        },
       13: {
title: "Cucumber!!!",
description(){
    let logBase = hasUpgrade('m', 12) ? 3.5 : 10
    let mult = new Decimal(1).add(player.points.add(1).log(logBase))
    return "根据点数数量提升黄瓜获取<br>当前倍率：x"+format(mult)
},
    unlocked(){return hasUpgrade('c', 12)},
    cost: new Decimal(10),
    canAfford: cucumberUpgradeCanAfford(13),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 13)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
        },
       14: {
title: "黄瓜殿堂",
    description: "点数获取翻5倍，解锁一个可购买项",
    cost: new Decimal(30),
    canAfford: cucumberUpgradeCanAfford(14),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 14)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('c', 13)},
},
       15: {
title: "黄瓜银行",
    description: "点数获取翻6倍",
    cost: new Decimal(3200),
    canAfford: cucumberUpgradeCanAfford(15),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 15)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('c', 14)},
},
       21: {
title: "黄瓜GO!",
    description: "解锁新层级",
    cost: new Decimal(40000),
    canAfford: cucumberUpgradeCanAfford(21),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 21)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('c', 15)},
},
       22: {
title: "黄瓜之仙",
    description: "解锁一个可购买项",
    cost: new Decimal(5e20),
    canAfford: cucumberUpgradeCanAfford(22),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 22)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('m', 13)},
},
       23: {
title: "cucumber god",
    description: "再解锁一个可购买项",
    cost: new Decimal(1e25),
    canAfford: cucumberUpgradeCanAfford(23),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 23)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('c', 22)},
},
        24: {
title: "cucumber king",
    description: "最后解锁一个可购买项",
    cost: new Decimal(5.49e48),
    canAfford: cucumberUpgradeCanAfford(24),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 24)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('c', 23)},
},
        25: {
title: "cucumber emperor",
    description: "解锁新层级",
    cost: new Decimal(1e100),
    canAfford: cucumberUpgradeCanAfford(25),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 25)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('c', 24)},
},
        31: {
title: "dark cucumber",
    description: "黄瓜点数获取乘1e10",
    cost: new Decimal("1e1000"),
    canAfford: cucumberUpgradeCanAfford(31),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 31)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('u', 13)},
},
        32: {
title: "infinite cucumber",
    description: "黄瓜点数获取乘2e11",
    cost: new Decimal("1e1310"),
    canAfford: cucumberUpgradeCanAfford(32),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 32)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('c', 31)},
},
        33: {
title: "infinite cucumber^2",
    description: "点数获取乘3e12,解锁黄瓜可购买项5",
    cost: new Decimal("1e1500"),
    canAfford: cucumberUpgradeCanAfford(33),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 33)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('c', 32)},
},
        34: {
title: "infinite cucumber^3",
    description: "点数获取乘4e13,解锁黄瓜可购买项6",
    cost: new Decimal("1e1630"),
    canAfford: cucumberUpgradeCanAfford(34),
    pay: payCucumberUpgrade,
    style() {
        return hasUpgrade("t", 34)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    unlocked(){return hasUpgrade('c', 33)},
},
        35: {
title: "infinite cucumber^10086",
    description: "点数获取乘5e14",
    cost: new Decimal("1e2222"),
    canAfford: cucumberUpgradeCanAfford(35),
    style() {
        return hasUpgrade("t", 35)
            ? { background: "linear-gradient(90deg, #ff0000, #00ff00)", color: "#ffffff" }
            : {}
    },
    pay: payCucumberUpgrade,
    unlocked(){return hasUpgrade('c', 34)},
},
        41: {
title: "114514",
    description: "点数获取乘1e20,解锁新universe升级",
    cost: new Decimal("1e2590"),
    canAfford: cucumberUpgradeCanAfford(41),
    pay: payCucumberUpgrade,
    unlocked(){return hasUpgrade('c', 35)},
},
        42: {
title: "114514^2",
    description: "解锁新层级",
    cost: new Decimal("1e10300"),
    canAfford: cucumberUpgradeCanAfford(42),
    pay: payCucumberUpgrade,
    unlocked(){return hasUpgrade('c', 41)},
},
        43: {
            title: "?????",
            description: "解锁新层级",
            cost: new Decimal("e2325000"),
            unlocked() { return hasUpgrade("i", 24) },
},
    },
    buyables: {
    buyMaxText: "购买最大数量",
    11: {
        title: "黄瓜收割机",
        cost(x) { return new Decimal(30).mul(Decimal.pow(2.5, x)) },
        effect(x) { return Decimal.pow(2, x) },
        display() {
            return "每次购买使黄瓜点数获取翻倍<br>拥有数量：" +
                format(getBuyableAmount(this.layer, this.id)) +
                "<br>当前效果：x" + format(buyableEffect(this.layer, this.id)) +
                "<br>下次购买成本：" + format(tmp[this.layer].buyables[this.id].cost) + " 黄瓜点数"
        },
        unlocked() { return hasUpgrade(this.layer, 14) },
        canAfford() { return player[this.layer].points.gte(tmp[this.layer].buyables[this.id].cost) },
        buy() {
            let cost = tmp[this.layer].buyables[this.id].cost
            if (!hasMilestone("m", 5)) {
                player[this.layer].points = player[this.layer].points.sub(cost)
            }
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
        buyMaxUnlocked() { return hasMilestone("m", 3) },
        buyMax() {
            if (!hasMilestone("m", 3)) return

            let points = player[this.layer].points
            let nextCost = tmp[this.layer].buyables[this.id].cost
            if (hasMilestone("m", 5)) {
                let amount = points.div(nextCost).log(2.5).floor().add(1)
                if (amount.lte(0)) return
                addBuyables(this.layer, this.id, amount)
                return
            }

            let amount = points.times(1.5).div(nextCost).add(1).log(2.5).floor()
            let totalCostFor = amount => nextCost.mul(Decimal.pow(2.5, amount).sub(1)).div(1.5)
            let totalCost = totalCostFor(amount)
            while (amount.gt(0) && totalCost.gt(points)) {
                amount = amount.sub(1)
                totalCost = totalCostFor(amount)
            }
            let nextTotalCost = totalCostFor(amount.add(1))
            while (nextTotalCost.lte(points)) {
                amount = amount.add(1)
                totalCost = nextTotalCost
                nextTotalCost = totalCostFor(amount.add(1))
            }
            if (amount.lte(0)) return

            player[this.layer].points = points.sub(totalCost)
            addBuyables(this.layer, this.id, amount)
        },
    },
    12: {
        title: "黄瓜平行宇宙",
        cost(x) { return new Decimal(1e8).pow(Decimal.pow(1.5, x)) },
        effect(x) { return player.m.points.pow(x.add(1)).log(10).max(1) },
        display() {
            return "点数获取乘数：x" + format(buyableEffect(this.layer, this.id)) +
                "<br>拥有等级：" + formatWhole(getBuyableAmount(this.layer, this.id)) +
                "<br>下次购买成本：" + format(tmp[this.layer].buyables[this.id].cost) + " 黄瓜点数"
        },
        unlocked() { return hasUpgrade(this.layer, 22) },
        canAfford() { return player[this.layer].points.gte(tmp[this.layer].buyables[this.id].cost) },
        buy() {
            let cost = tmp[this.layer].buyables[this.id].cost
            player[this.layer].points = player[this.layer].points.sub(cost)
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
        buyMaxUnlocked() { return hasMilestone("u", 1) },
        buyMax() {
            let points = player[this.layer].points
            let amount = getBuyableAmount(this.layer, this.id)
            let bought = new Decimal(0)

            while (points.gte(this.cost(amount))) {
                points = points.sub(this.cost(amount))
                amount = amount.add(1)
                bought = bought.add(1)
            }

            if (bought.gt(0)) {
                player[this.layer].points = points
                setBuyableAmount(this.layer, this.id, amount)
            }
        },
    },
    13: {
        title: "永恒黄瓜",
        cost(x) { return new Decimal(30).mul(Decimal.pow(10000, x)) },
        effect(x) { return Decimal.pow(3.1415926, x) },
        display() {
            return "每购买一次使黄瓜点数获取乘以 3.1415926" +
                "<br>拥有数量：" + formatWhole(getBuyableAmount(this.layer, this.id)) +
                "<br>当前效果：x" + format(buyableEffect(this.layer, this.id)) +
                "<br>下次购买成本：" + format(tmp[this.layer].buyables[this.id].cost) + " 黄瓜点数"
        },
        unlocked() { return hasUpgrade(this.layer, 23) },
        canAfford() { return player[this.layer].points.gte(tmp[this.layer].buyables[this.id].cost) },
        buy() {
            let cost = tmp[this.layer].buyables[this.id].cost
            player[this.layer].points = player[this.layer].points.sub(cost)
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
        buyMaxUnlocked() { return hasMilestone("u", 2) },
        buyMax() {
            let points = player[this.layer].points
            let amount = getBuyableAmount(this.layer, this.id)
            let nextCost = this.cost(amount)
            if (points.lt(nextCost)) return

            let bought
            if (hasMilestone("m", 5)) {
                bought = points.div(nextCost).log(10000).floor().add(1)
            } else {
                bought = points.times(9999).div(nextCost).add(1).log(10000).floor()
            }
            if (bought.lte(0)) return

            let totalCost = nextCost.mul(Decimal.pow(10000, bought).sub(1)).div(9999)
            if (!hasMilestone("m", 5) && totalCost.gt(points)) {
                bought = bought.sub(1)
                if (bought.lte(0)) return
                totalCost = nextCost.mul(Decimal.pow(10000, bought).sub(1)).div(9999)
            }

            if (!hasMilestone("m", 5)) player[this.layer].points = points.sub(totalCost)
            setBuyableAmount(this.layer, this.id, amount.add(bought))
        },
    },
    14: {
        title: "无穷黄瓜",
        cost(x) { return new Decimal(30000).mul(Decimal.pow(12555, x)) },
        effect(x) { return Decimal.pow(3.1415926, x) },
        display() {
            return "每购买一次使点数获取乘以 3.1415926" +
                "<br>拥有数量：" + formatWhole(getBuyableAmount(this.layer, this.id)) +
                "<br>当前效果：x" + format(buyableEffect(this.layer, this.id)) +
                "<br>下次购买成本：" + format(tmp[this.layer].buyables[this.id].cost) + " 黄瓜点数"
        },
        unlocked() { return hasUpgrade(this.layer, 24) },
        canAfford() { return player[this.layer].points.gte(tmp[this.layer].buyables[this.id].cost) },
        buy() {
            let cost = tmp[this.layer].buyables[this.id].cost
            player[this.layer].points = player[this.layer].points.sub(cost)
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
        buyMaxUnlocked() { return hasMilestone("u", 3) },
        buyMax() {
            let points = player[this.layer].points
            let amount = getBuyableAmount(this.layer, this.id)
            let nextCost = this.cost(amount)
            if (points.lt(nextCost)) return

            let bought = points.times(12554).div(nextCost).add(1).log(12555).floor()
            if (bought.lte(0)) return

            let totalCost = nextCost.mul(Decimal.pow(12555, bought).sub(1)).div(12554)
            if (totalCost.gt(points)) {
                bought = bought.sub(1)
                if (bought.lte(0)) return
                totalCost = nextCost.mul(Decimal.pow(12555, bought).sub(1)).div(12554)
            }

            player[this.layer].points = points.sub(totalCost)
            setBuyableAmount(this.layer, this.id, amount.add(bought))
        },
    },
    15: {
        title: "终焉黄瓜",
        cost(x) { return new Decimal("1e1100").mul(Decimal.pow(1e100, x)) },
        effect(x) { return Decimal.pow(10, x) },
        display() {
            return "每次购买使点数和黄瓜点数获取乘以 10" +
                "<br>拥有数量：" + formatWhole(getBuyableAmount(this.layer, this.id)) +
                "<br>当前效果：x" + format(buyableEffect(this.layer, this.id)) +
                "<br>下次购买成本：" + format(tmp[this.layer].buyables[this.id].cost) + " 黄瓜点数"
        },
        unlocked() { return hasUpgrade(this.layer, 33) },
        canAfford() { return player[this.layer].points.gte(tmp[this.layer].buyables[this.id].cost) },
        buy() {
            let cost = tmp[this.layer].buyables[this.id].cost
            player[this.layer].points = player[this.layer].points.sub(cost)
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            
        },
        buyMaxUnlocked() { return hasMilestone("u", 4) },
        buyMax() { buyMaxGeometricBuyable(this.layer, this.id, 1e100) },
    },
   16: {
       title: "universe cucumber",
       cost(x) { return new Decimal("1e1000").mul(Decimal.pow(1e99, x)) },
       effect(x) { return Decimal.pow(20, x) },
       display() {
           return "每次购买使点数和黄瓜点数获取乘以 20" +
               "<br>拥有数量：" + formatWhole(getBuyableAmount(this.layer, this.id)) +
               "<br>当前效果：x" + format(buyableEffect(this.layer, this.id)) +
               "<br>下次购买成本：" + format(tmp[this.layer].buyables[this.id].cost) + " 黄瓜点数"
       },
       unlocked() { return hasUpgrade(this.layer, 34) },
       canAfford() { return player[this.layer].points.gte(tmp[this.layer].buyables[this.id].cost) },
       buy() {
           let cost = tmp[this.layer].buyables[this.id].cost
           player[this.layer].points = player[this.layer].points.sub(cost)
           setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
       },
       buyMaxUnlocked() { return hasMilestone("u", 4) },
       buyMax() { buyMaxGeometricBuyable(this.layer, this.id, 1e99) },
   },
},
}),
addLayer("m", {
    name: 'money', // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: 'M', // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 2, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    row: 1, // Row the layer is in on the tree (0 is the first row)
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
    }},
    color: "#00eeff",
    resource: "moneys", // Name of prestige currency
    baseResource: "cucumber points", // Name of resource prestige is based on
    baseAmount() {return player.c.points}, // Get the current amount of baseResource
    type: "custom", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1)
        if (hasMilestone("i", 0)) mult = mult.times(100)
        if (hasMilestone("i", 1)) mult = mult.times(100)
        if (hasMilestone("i", 2)) mult = mult.times(100)
        if (hasMilestone("t", 0)) mult = mult.times("1e18")
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    requires: new Decimal(300000),
    passiveGeneration() {
        if (hasMilestone("t", 0)) return 1e48
        return hasMilestone("i", 0) ? 1 : hasMilestone("u", 0) ? 0.1 : 0
    },
    getResetGain() {
        return player.c.points.div(300000).sqrt().floor().times(tmp.m.gainMult).sub(player.m.points).max(0)
    },
    getNextAt() {
        let nextBaseAmount = player.m.points.add(1).div(tmp.m.gainMult).ceil()
        return new Decimal(300000).mul(nextBaseAmount.pow(2))
    },
    canReset() {
        return player.c.points.gte(this.getNextAt())
    },
    resetsNothing() { return hasUpgrade("t", 25) },
    prestigeButtonText() {
        return "重置获得 +" + formatWhole(tmp[this.layer].resetGain) + " moneys<br>需要 " +
            formatWhole(tmp[this.layer].nextAt) + " 黄瓜点数（当前：" + formatWhole(player.c.points) + "）"
    },
    hotkeys: [
        {key: "m", description: "M: Reset for moneys", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    doReset(resettingLayer) {
        if (layers[resettingLayer].row > this.row) {
            layerDataReset(this.layer)
            if (resettingLayer === "i") player[this.layer].unlocked = false
        }
    },
    autoUpgrade() { return hasMilestone("i", 1) },
    layerShown(){return hasUpgrade('c', 21) || player[this.layer].unlocked},
    infoboxes: {
    lore: {
        title: "前言",
        body() { return "你拥有了许多黄瓜，你决定用黄瓜卖钱。" },
    },
},
    milestones: {
        0: {
            requirementDescription: "获得 1 moneys",
            effectDescription: "黄瓜点数获取翻1.7倍",
            done() { return player.m.points.gte(1) }
        },
        1: {
            requirementDescription: "获得 2 moneys",
            effectDescription: "黄瓜点数获取乘以 1.5；购买黄瓜升级不消耗黄瓜点数（仍需达到升级价格）",
            done() { return player.m.points.gte(2) }
        },
        2: {
            requirementDescription: "获得 8 moneys",
            effectDescription: "点数获取乘以 25，并自动购买黄瓜升级",
            done() { return player.m.points.gte(8) }
        },
        3: {
            requirementDescription: "获得 1500 moneys",
            effectDescription: "点数获取乘以 10，并解锁黄瓜收割机最大购买",
            done() { return player.m.points.gte(1500) }
        },
        4: {
            requirementDescription: "获得 8000 moneys",
            effectDescription: "点数获取乘以 8，并自动购买最大数量的黄瓜收割机",
            done() { return player.m.points.gte(8000) }
        },
        5: {
            requirementDescription: "获得 80000 moneys",
            effectDescription: "点数获取乘以 12.5；购买黄瓜收割机不消耗黄瓜点数（仍需达到价格）",
            done() { return player.m.points.gte(80000) }
        },
        6: {
            requirementDescription: "获得 1000000 moneys",
            effectDescription: "解锁money升级",
            done() { return player.m.points.gte(1000000) }
        }
    },
    upgrades: {
        11: {
            title: "黄瓜星球",
            description: "黄瓜升级2公式中的 log(5) 改为 log(2)",
            cost: new Decimal(1000000),
            unlocked() { return hasMilestone("m", 6) },
        },
        12: {
            title: "黄瓜之神",
            description: "黄瓜升级3公式中的 log(10) 改为 log(3.5)",
            cost: new Decimal(6000000),
            unlocked() { return hasUpgrade('m', 11) },
        },
        13: {
            title: "黄瓜之王",
            description: "解锁新黄瓜升级",
            cost: new Decimal(25000000),
            unlocked() { return hasUpgrade('m', 12) },
        },
        14: {
            title: "黄瓜盛世",
            description(){
                // logBase should be defined based on upgrade or milestone conditions; it determines the logarithm base for the multiplier calculation.
                // Please ensure logBase is set before using it below.
                let logBase = 2 // Example: set logBase to 2, or adjust as needed
                let mult = new Decimal(1).add(player.m.points.add(1).log(logBase));
                return "点数获取乘以 max(1, log2(moneys))<br>当前倍率：x"+format(mult);
            },
            cost: new Decimal(1e160),
            unlocked() { return hasMilestone("u", 2) },
        },
        15: {
            title: "黄瓜之圣",
            description: "黄瓜点数获取乘255000",
            cost: new Decimal(1e170),
            unlocked() { return hasUpgrade('m', 14) },
        },
        21: {
            title: "!?黄瓜!?",
            description: "点数获取乘1000000",
            cost: new Decimal(1e219),
            unlocked() { return hasUpgrade('m', 15) },
        },
        22: {
            title: "!?瓜瓜!?",
            description: "黄瓜点数获取乘1000000",
            cost: new Decimal(1e250),
            unlocked() { return hasUpgrade('m', 21) },
        },
        23: {
            title: "!?瓜瓜*100!?",
            description: "黄瓜点数和获点数取乘1000000,解锁universe层级的新东西",
            cost: new Decimal(1e300),
            unlocked() { return hasUpgrade('m', 22) },
        },
    },
})
addLayer("u", {
    name: 'universe', // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: 'U', // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 3, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    row: 1, // Row the layer is in on the tree (0 is the first row)
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
    }},
    color: "#f700ff",
    resource: "universes", // Name of prestige currency
    baseResource: "cucumber points", // Name of resource prestige is based on
    baseAmount() {return player.c.points}, // Get the current amount of baseResource
    type: "custom", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1) // Initialize gain multiplier
        if (hasUpgrade("u",14)) mult = mult.times(10)
        if (hasUpgrade("u",21)) mult = mult.times(25)
        if (hasUpgrade("u",22)) mult = mult.times(100)
        if (hasMilestone("i", 0)) mult = mult.times(10)
        if (hasMilestone("i", 1)) mult = mult.times(10)
        if (hasMilestone("i", 2)) mult = mult.times(10)
        if (hasMilestone("t", 0)) mult = mult.times("1e10")
        return mult
    },
    passiveGeneration() { return hasMilestone("i", 5) ? 1 : 0 },
    requires: new Decimal("1e100"),
    getResetGain() {
        let baseAmount = player.c.points
        if (baseAmount.lt(this.requires)) return new Decimal(0)
        let totalUniverses = baseAmount.log(10).sub(100).div(10).floor().add(1)

        return totalUniverses.times(tmp.u.gainMult)
    },
    getNextAt() {
        let totalUniverses = this.getResetGain().div(tmp.u.gainMult)
        return Decimal.pow(10, new Decimal(100).add(totalUniverses.times(10)))
    },
    canReset() {
        return player.c.points.gte(this.requires)
    },
    resetsNothing() { return hasUpgrade("t", 25) },
    prestigeButtonText() {
        return "重置获得 +" + formatWhole(tmp[this.layer].resetGain) + " universes<br>需要 " +
            format(tmp[this.layer].nextAt) + " 黄瓜点数"
    },
    layerShown() {
        return player.c.points.gte(this.requires) || player[this.layer].unlocked
    },
    doReset(resettingLayer) {
        if (layers[resettingLayer].row > this.row) {
            layerDataReset(this.layer, resettingLayer === "i" ? [] : ["points"])
            if (resettingLayer === "i") player[this.layer].unlocked = false
        }
    },
    autoUpgrade() { return hasMilestone("i", 3) },
    milestones: {
        0: {
            requirementDescription: "获得 1 universes",
            effectDescription: "每秒钟获得 100% 可重置获得的黄瓜点数和 10% 可重置获得的 moneys",
            done() { return player.u.points.gte(1) }
        },
        1: {
            requirementDescription: "获得 3 universes",
            effectDescription: "点数和黄瓜点数获取乘1000，自动购买最大黄瓜层级可购买项2",
            done() { return player.u.points.gte(3) }
        },
        2: {
            requirementDescription: "获得 15 universes",
            effectDescription: "点数和黄瓜点数获取乘10000，自动购买最大黄瓜层级可购买项3,解锁money升级4",
            done() { return player.u.points.gte(15) }
        },
        3: {
            requirementDescription: "获得 80 universes",
            effectDescription: "点数和黄瓜点数获取乘1000000，自动购买最大黄瓜层级可购买项4,解锁universe升级",
            done() { return player.u.points.gte(80) }
        },
        4: {
            requirementDescription: "获得 1e3500 黄瓜点数",
            effectDescription: "自动购买最大黄瓜层级可购买项5,6",
            done() { return player.c.points.gte("1e3500") }
        },
    },
    upgrades: {
        11: {
            title: "黄瓜万世",
            description: "黄瓜点数获取乘1000000,点数获取乘10000000",
            cost: new Decimal(1000),
            unlocked() { return hasMilestone("u", 3) },
        },
        12: {
            title: "轮回黄瓜",
            description: "黄瓜点数获取乘10000000,点数获取乘1000000",
            cost: new Decimal(1000),
            unlocked() { return hasUpgrade("u", 11) },
        },
        13: {
            title: "黄瓜宇宙",
            description: "解锁新黄瓜升级",
            cost: new Decimal(2000),
            unlocked() { return hasUpgrade("u", 12) },
        },
        14: {
            title: "hghg",
            description: "宇宙获取乘10",
            cost: new Decimal(2000),
            unlocked() { return hasUpgrade("c", 41) },
        },
        15: {
            title: "[妄念]",
            description: "点数和黄瓜点数获取乘2.2e22",
            cost: new Decimal(30000),
            unlocked() { return hasUpgrade("u", 14) },
        },
        21: {
            title: "hghg^2",
            description: "宇宙获取乘25",
            cost: new Decimal(100000),
            unlocked() { return hasUpgrade("u", 15) },
        },
        22: {
            title: "!?不做平衡!?",
            description: "宇宙获取乘100，黄瓜点数和点数乘1e33",
            cost: new Decimal(1000000),
            unlocked() { return hasUpgrade("u", 21) },
        },
        23: {
            title: "!?数值膨胀!?",
            description: "黄瓜点数和点数乘1e45",
            cost: new Decimal(100000000),
            unlocked() { return hasUpgrade("u", 22) },
        },
    }
}),
addLayer("i", {
    name: 'infinity', // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: 'I', // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 4, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    row: 2, // Row the layer is in on the tree (0 is the first row)
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
        timeSpaceParticles: new Decimal(0),
        oneDimensionalSpace: new Decimal(0),
        twoDimensionalSpace: new Decimal(0),
        threeDimensionalSpace: new Decimal(0),
        fourDimensionalSpace: new Decimal(0),
    }},
    color: "#ff7700",
    resource: "infinities", // Name of prestige currency
    baseResource: "cucumber points", // Name of resource prestige is based on
    baseAmount() {return player.c.points}, // Get the current amount of baseResource
    type: "custom", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1) // Initialize gain multiplier
        if (hasUpgrade('i', 14)) mult = mult.times(10)
        if (hasUpgrade('i', 15)) mult = mult.times(10)
        if (hasUpgrade('i', 21)) mult = mult.times(10)
        if (hasUpgrade('i', 22)) mult = mult.times(12)
        if (hasUpgrade('i', 24)) mult = mult.times(12)
        return mult
    },
    passiveGeneration() {
        if (hasMilestone("t", 4)) return 1e8
        if (hasMilestone("t", 3)) return 1e6
        if (hasMilestone("t", 2)) return 1000
        return hasMilestone("t", 1) ? 10 : 0
    },
    autoUpgrade() { return hasMilestone("t", 2) },
    requires: new Decimal("1e10300"),
    getResetGain() {
        let baseAmount = player.c.points
        if (baseAmount.lt(this.requires)) return new Decimal(0)
        let totalInfinities = baseAmount.log(10).sub(10300).div(308).floor().add(1)

        return totalInfinities.times(tmp.i.gainMult)
    },
    getNextAt() {
        let totalInfinities = this.getResetGain().div(tmp.i.gainMult)
        return Decimal.pow(10, new Decimal(10300).add(totalInfinities.times(308)))
    },
    canReset() {
        return player.c.points.gte(this.requires)
    },
    resetsNothing() { return hasUpgrade("t", 25) },
    prestigeButtonText() {
        return "重置获得 +" + formatWhole(tmp[this.layer].resetGain) + " infinities<br>需要 " +
            format(tmp[this.layer].nextAt) + " 黄瓜点数"
    },
    layerShown() {
        return player[this.layer].unlocked
    },
    doReset(resettingLayer) {
        if (layers[resettingLayer].row > this.row) {
            layerDataReset(this.layer, ["points", "timeSpaceParticles", "oneDimensionalSpace", "twoDimensionalSpace", "threeDimensionalSpace", "fourDimensionalSpace"])
            if (resettingLayer === "t" && hasMilestone("t", 3)) {
                player.i.milestones = [0, 1, 3, 4, 5]
            }
        }
    },
    update(diff) {
        if (player.c.points.gt(this.requires) && !player.i.unlocked) {
            player.i.unlocked = true
            needCanvasUpdate = true
        }
        if (hasUpgrade("i", 11)) {
            let particleGain = Decimal.pow(2, player.i.upgrades.length).times(player.i.oneDimensionalSpace.max(1))
            if (hasUpgrade("i", 24)) {
                let spaceProduct = player.i.oneDimensionalSpace
                    .times(player.i.twoDimensionalSpace)
                    .times(player.i.threeDimensionalSpace)
                    .times(player.i.fourDimensionalSpace)
                particleGain = particleGain.times(spaceProduct.pow(2))
            }
            if (hasUpgrade("o", 12)) particleGain = particleGain.pow(2)
            if (hasUpgrade("t", 11)) particleGain = particleGain.times("1e1000000")
            if (hasUpgrade("t", 12)) {
                let spaceProduct = player.i.oneDimensionalSpace
                    .times(player.i.twoDimensionalSpace)
                    .times(player.i.threeDimensionalSpace)
                    .times(player.i.fourDimensionalSpace)
                particleGain = particleGain.times(spaceProduct.pow(2.2))
            }
            player.i.timeSpaceParticles = player.i.timeSpaceParticles.add(particleGain.times(diff))
        }
        if (hasUpgrade("i", 14)) {
            let spaceGainMultiplier = (hasUpgrade("i", 21) ? 25 : 1) * (hasUpgrade("i", 22) ? 100 : 1)
            let originSpaceGainMultiplier = new Decimal(1)
            if (hasUpgrade("o", 15)) originSpaceGainMultiplier = originSpaceGainMultiplier.times("1e666")
            if (hasUpgrade("o", 22)) originSpaceGainMultiplier = originSpaceGainMultiplier.times("1e2000")
            let oneDimensionalSpaceGain = player.i.twoDimensionalSpace.max(1)
                .times(spaceGainMultiplier)
                .times(originSpaceGainMultiplier)
            if (hasMilestone("t", 2)) oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e2000")
            if (hasMilestone("t", 3)) oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e3000")
            if (hasMilestone("t", 4)) oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e5000")
            if (hasMilestone("t", 5)) oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e10000")
            if (hasMilestone("t", 6)) oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e15000")
            if (hasMilestone("t", 7)) oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e25000")
            if (hasUpgrade("t", 11)) oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e88888")
            if (hasUpgrade("t", 14)) oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e150000")
            let twoDimensionalSpaceGain = hasUpgrade("i", 21)
                ? player.i.threeDimensionalSpace.times(spaceGainMultiplier)
                : new Decimal(1)
            twoDimensionalSpaceGain = twoDimensionalSpaceGain.times(originSpaceGainMultiplier)
            if (hasMilestone("t", 2)) twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e2000")
            if (hasMilestone("t", 3)) twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e3000")
            if (hasMilestone("t", 4)) twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e5000")
            if (hasMilestone("t", 5)) twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e10000")
            if (hasMilestone("t", 6)) twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e15000")
            if (hasMilestone("t", 7)) twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e25000")
            if (hasUpgrade("t", 11)) twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e88888")
            if (hasUpgrade("t", 14)) twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e150000")
            player.i.oneDimensionalSpace = player.i.oneDimensionalSpace.add(oneDimensionalSpaceGain.times(diff))
            player.i.twoDimensionalSpace = player.i.twoDimensionalSpace.add(twoDimensionalSpaceGain.times(diff))
        }
        if (hasUpgrade("i", 21)) {
            let threeDimensionalSpaceGain = new Decimal(1)
            if (hasUpgrade("i", 22)) {
                threeDimensionalSpaceGain = player.i.fourDimensionalSpace.times(100)
            }
            if (hasUpgrade("o", 14)) {
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e150")
            }
            if (hasMilestone("t", 2)) threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e2000")
            if (hasMilestone("t", 3)) threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e3000")
            if (hasMilestone("t", 4)) threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e5000")
            if (hasMilestone("t", 5)) threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e10000")
            if (hasMilestone("t", 6)) threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e15000")
            if (hasMilestone("t", 7)) threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e25000")
            if (hasUpgrade("t", 11)) threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e88888")
            if (hasUpgrade("t", 14)) threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e150000")
            player.i.threeDimensionalSpace = player.i.threeDimensionalSpace.add(threeDimensionalSpaceGain.times(diff))
        }
        if (hasUpgrade("i", 22)) {
            let fourDimensionalSpaceGain = hasUpgrade("o", 13) ? new Decimal("1e100") : new Decimal(1)
            fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(buyableEffect("o", 11))
            fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(buyableEffect("o", 12))
            fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(buyableEffect("o", 13))
            fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(buyableEffect("o", 14))
            if (hasMilestone("t", 2)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e1999")
            if (hasMilestone("t", 3)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e2999")
            if (hasMilestone("t", 4)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e4999")
            if (hasMilestone("t", 5)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e9999")
            if (hasMilestone("t", 6)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e14999")
            if (hasMilestone("t", 7)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e24999")
            if (hasUpgrade("t", 11)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e30000")
            if (hasUpgrade("t", 14)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e99999")
            if (hasUpgrade("t", 21)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(getSapphireDimensionMultiplier())
            player.i.fourDimensionalSpace = player.i.fourDimensionalSpace.add(fourDimensionalSpaceGain.times(diff))
        }
        if (hasMilestone("i", 4)) {
            if (!player.m.unlocked || !player.u.unlocked) needCanvasUpdate = true
            player.m.unlocked = true
            player.u.unlocked = true
        }
    },
    midsection: [
        ["display-text", function() {
            let spaceGainMultiplier = (hasUpgrade("i", 21) ? 25 : 1) * (hasUpgrade("i", 22) ? 100 : 1)
            let originSpaceGainMultiplier = new Decimal(1)
            if (hasUpgrade("o", 15)) originSpaceGainMultiplier = originSpaceGainMultiplier.times("1e666")
            if (hasUpgrade("o", 22)) originSpaceGainMultiplier = originSpaceGainMultiplier.times("1e2000")
            let twoDimensionalSpaceGain = hasUpgrade("i", 14)
                ? (hasUpgrade("i", 21)
                    ? player.i.threeDimensionalSpace.times(spaceGainMultiplier)
                    : new Decimal(1))
                : new Decimal(0)
            if (hasUpgrade("i", 14)) {
                twoDimensionalSpaceGain = twoDimensionalSpaceGain.times(originSpaceGainMultiplier)
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 2)) {
                twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e2000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 3)) {
                twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e3000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 4)) {
                twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e5000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 5)) {
                twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e10000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 6)) {
                twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e15000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 7)) {
                twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e25000")
            }
            let oneDimensionalSpaceGain = hasUpgrade("i", 14)
                ? player.i.twoDimensionalSpace.max(1)
                    .times(spaceGainMultiplier)
                    .times(originSpaceGainMultiplier)
                : new Decimal(0)
            if (hasUpgrade("i", 14) && hasMilestone("t", 2)) {
                oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e2000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 3)) {
                oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e3000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 4)) {
                oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e5000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 5)) {
                oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e10000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 6)) {
                oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e15000")
            }
            if (hasUpgrade("i", 14) && hasMilestone("t", 7)) {
                oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e25000")
            }
            let threeDimensionalSpaceGain = hasUpgrade("i", 21) ? new Decimal(1) : new Decimal(0)
            if (hasUpgrade("i", 21) && hasUpgrade("i", 22)) {
                threeDimensionalSpaceGain = player.i.fourDimensionalSpace.times(100)
            }
            if (hasUpgrade("i", 21) && hasUpgrade("o", 14)) {
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e150")
            }
            if (hasUpgrade("i", 21) && hasMilestone("t", 2)) {
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e2000")
            }
            if (hasUpgrade("i", 21) && hasMilestone("t", 3)) {
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e3000")
            }
            if (hasUpgrade("i", 21) && hasMilestone("t", 4)) {
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e5000")
            }
            if (hasUpgrade("i", 21) && hasMilestone("t", 5)) {
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e10000")
            }
            if (hasUpgrade("i", 21) && hasMilestone("t", 6)) {
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e15000")
            }
            if (hasUpgrade("i", 21) && hasMilestone("t", 7)) {
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e25000")
            }
            let fourDimensionalSpaceGain = hasUpgrade("i", 22)
                ? (hasUpgrade("o", 13) ? new Decimal("1e100") : new Decimal(1))
                : new Decimal(0)
            if (hasUpgrade("i", 22)) {
                fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(buyableEffect("o", 11))
                fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(buyableEffect("o", 12))
                fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(buyableEffect("o", 13))
                fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(buyableEffect("o", 14))
                if (hasMilestone("t", 2)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e1999")
                if (hasMilestone("t", 3)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e2999")
                if (hasMilestone("t", 4)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e4999")
                if (hasMilestone("t", 5)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e9999")
                if (hasMilestone("t", 6)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e14999")
                if (hasMilestone("t", 7)) fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e24999")
            }
            let particleGain = hasUpgrade("i", 11)
                ? Decimal.pow(2, player.i.upgrades.length).times(player.i.oneDimensionalSpace.max(1))
                : new Decimal(0)
            if (hasUpgrade("i", 11) && hasUpgrade("i", 24)) {
                let spaceProduct = player.i.oneDimensionalSpace
                    .times(player.i.twoDimensionalSpace)
                    .times(player.i.threeDimensionalSpace)
                    .times(player.i.fourDimensionalSpace)
                particleGain = particleGain.times(spaceProduct.pow(2))
            }
            if (hasUpgrade("o", 12)) particleGain = particleGain.pow(2)
            if (hasUpgrade("t", 12)) {
                let spaceProduct = player.i.oneDimensionalSpace
                    .times(player.i.twoDimensionalSpace)
                    .times(player.i.threeDimensionalSpace)
                    .times(player.i.fourDimensionalSpace)
                particleGain = particleGain.times(spaceProduct.pow(2.2))
            }
            if (hasUpgrade("t", 11)) {
                oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e88888")
                twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e88888")
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e88888")
                fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e30000")
                particleGain = particleGain.times("1e1000000")
            }
            if (hasUpgrade("t", 14)) {
                oneDimensionalSpaceGain = oneDimensionalSpaceGain.times("1e150000")
                twoDimensionalSpaceGain = twoDimensionalSpaceGain.times("1e150000")
                threeDimensionalSpaceGain = threeDimensionalSpaceGain.times("1e150000")
                fourDimensionalSpaceGain = fourDimensionalSpaceGain.times("1e99999")
            }
            if (hasUpgrade("t", 21)) {
                fourDimensionalSpaceGain = fourDimensionalSpaceGain.times(getSapphireDimensionMultiplier())
            }
            let exponent = hasUpgrade("t", 34) ? 250000 : hasUpgrade("t", 33) ? 50000 : hasUpgrade("t", 32) ? 12500 : hasUpgrade("t", 31) ? 5000 : hasUpgrade("t", 15) ? 2900 : hasUpgrade("t", 13) ? 2000 : hasUpgrade("o",11) ? 1225 : hasUpgrade("i",23) ? 900 : hasUpgrade("i", 13) ? 300 : hasUpgrade("i", 12) ? 200 : 150
            let particleMultiplier = hasUpgrade("i", 11) ? player.i.timeSpaceParticles.max(1).pow(exponent) : new Decimal(1)
            return "四维时空：" + format(player.i.fourDimensionalSpace) +
                "<br>四维时空获取速度：" + format(fourDimensionalSpaceGain) + "/秒" +
                "<br>三维时空：" + format(player.i.threeDimensionalSpace) +
                "<br>三维时空获取速度：" + format(threeDimensionalSpaceGain) + "/秒" +
                "<br>二维时空：" + format(player.i.twoDimensionalSpace) +
                "<br>二维时空获取速度：" + format(twoDimensionalSpaceGain) + "/秒" +
                "<br>一维时空：" + format(player.i.oneDimensionalSpace) +
                "<br>一维时空获取速度：" + format(oneDimensionalSpaceGain) + "/秒" +
                "<br>时空粒子：" + format(player.i.timeSpaceParticles) +
                "<br>时空粒子获取速度：" + format(particleGain) + "/秒" +
                "<br>点数与黄瓜点数获取倍率：x" + format(particleMultiplier) +
                "（指数：" + exponent + "）"
        }],
    ],
    milestones:{
0: {
            requirementDescription: "获得 1 infinity point",
            effectDescription: "每秒钟获得 100% 可重置获得的黄瓜点数和 100% 可重置获得的 moneys,黄瓜点数获取乘10000，money获取乘100,宇宙获取乘10",
            done() { return player.i.points.gte(1) }
        },
1: {
            requirementDescription: "获得 2 infinity point",
            effectDescription: "自动购买money层的升级，黄瓜点数获取乘1000000，money获取乘100,宇宙获取乘10",
            done() { return player.i.points.gte(2) }
        },
2: {
            requirementDescription: "获得 5 infinity point",
            effectDescription: "黄瓜点数获取乘1e45，money获取乘100,宇宙获取乘10",
            done() { return player.i.points.gte(5) }
        },
3: {
            requirementDescription: "获得 13 infinity point",
            effectDescription: "自动购买宇宙层的升级,黄瓜点数获取乘1e45",
            done() { return player.i.points.gte(13) }
        },
4: {
            requirementDescription: "获得 32 infinity point",
            effectDescription: "自动解锁m和u层级,黄瓜点数和点数获取乘1e100",
            done() { return player.i.points.gte(32) }
        },
5: {
            requirementDescription: "获得 100 infinity point",
            effectDescription: "每秒钟获得 100% 可重置获得的宇宙,黄瓜点数和点数获取乘1e100",
            done() { return player.i.points.gte(100) }
        },
6: {
            requirementDescription: "获得 500 infinity point",
            effectDescription: "黄瓜点数和点数获取乘1e100,解锁无限升级",
            done() { return player.i.points.gte(500) }
        },
    },
    upgrades:{
11: {
            title: "@!#Y%#!$%%%&^",
            description: "黄瓜点数和点数获取乘1e222",
            cost: new Decimal(500),
            unlocked() { return hasMilestone("i", 6) },
        },
12: {
            title: "mrtnb",
            description: "时空粒子的公式指数由150变为200",
            cost: new Decimal(1000),
            unlocked() { return hasUpgrade("i", 11) },
        },
13: {
            title: "mrtnb^2",
            description: "时空粒子的公式指数由200变为300",
            cost: new Decimal(2000),
            unlocked() { return hasUpgrade("i", 12) },
        },
14: {
           title: "反物质维度",
            description: "无限点数获取乘10,解锁一维时空",
            cost: new Decimal(4000),
            unlocked() { return hasUpgrade("i", 13) },
        },
15: {
           title: "反物质维度^2",
            description: "无限点数获取乘10,解锁二维时空",
            cost: new Decimal(50000),
            unlocked() { return hasUpgrade("i", 14) },
        },
21: {
           title: "反物质维度^3.33",
            description: "无限点数获取乘10,一维时空和二维时空获取乘25,解锁三维时空",
            cost: new Decimal(1000000),
            unlocked() { return hasUpgrade("i", 15) },
        },
22: {
           title: "反物质维度^4.41",
            description: "无限点数获取乘12,一维,二维时空和三维时空获取乘100,解锁四维时空",
            cost: new Decimal(10000000),
            unlocked() { return hasUpgrade("i", 21) },
        },
23: {
            title: "mrtnb^3",
            description: "时空粒子的公式指数由300变为900",
            cost: new Decimal(1e8),
            unlocked() { return hasUpgrade("i", 22) },
        },
24: {
            title: "!?!?!?",
            description: "无限点数获取乘12,时空粒子获取乘(1~4维时空维度数量之积^2)",
            cost: new Decimal(1.5e8),
            unlocked() { return hasUpgrade("i", 23) },
        },
    }
}),
addLayer("o", {
    name: 'origin', // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: 'O', // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 5, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    row: 2, // Row the layer is in on the tree (0 is the first row)
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
    }},
    color: "#ffffff",
    resource: "origin", // Name of prestige currency
    baseResource: "cucumber points", // Name of resource prestige is based on
     baseAmount() {return player.c.points}, // Get the current amount of baseResource
    type: "custom", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1) // Initialize gain multiplier
        if (hasUpgrade('o', 24)) mult = mult.times(10)
        if (hasUpgrade('o', 25)) mult = mult.times(11.4514)
        return mult
    },
    passiveGeneration() { return hasMilestone("t", 7) ? 1 : 0 },
     requires: new Decimal("e2325000"),
    getResetGain() {
        let baseAmount = player.c.points
        if (baseAmount.lt(this.requires)) return new Decimal(0)
        let totalOrigin = baseAmount.log(10).sub(2325000).div(1000000).floor().add(1)

        return totalOrigin.times(tmp.o.gainMult)
    },
    getNextAt() {
        let totalOrigin = this.getResetGain().div(tmp.o.gainMult)
        return Decimal.pow(10, new Decimal(2325000).add(totalOrigin.times(1000000)))
    },
    canReset() {
        return player.c.points.gte(this.requires)
    },
    resetsNothing() { return hasUpgrade("t", 25) },
    prestigeButtonText() {
        return "重置获得 +" + formatWhole(tmp[this.layer].resetGain) + " origin<br>需要 " +
            format(tmp[this.layer].nextAt) + " 黄瓜点数"
    },
    layerShown() {
        return player.c.points.gte(this.requires) || player[this.layer].unlocked
    },
    doReset(resettingLayer) {
        if (layers[resettingLayer].row > this.row) {
            layerDataReset(this.layer, ["points", "timeSpaceParticles", "oneDimensionalSpace", "twoDimensionalSpace", "threeDimensionalSpace", "fourDimensionalSpace"])
        }
    },
    autoUpgrade() { return hasMilestone("t", 6) },
    automate() {
        if (hasMilestone("t", 5)) {
            buyBuyable(this.layer, 11)
            buyBuyable(this.layer, 12)
            buyBuyable(this.layer, 13)
            buyBuyable(this.layer, 14)
        }
    },
    upgrades: {
        11: {
            title: "!#!$#%^%&^&*^",
            description: "时空粒子获取指数加325",
            cost: new Decimal(1),
            canAfford: originUpgradeCanAfford(11),
            pay: payOriginUpgrade,
            unlocked() { return true },
        },
        12: {
            title: "DFTT#%@$@YY^E%",
            description: "时空粒子获取^2",
            cost: new Decimal(2),
            canAfford: originUpgradeCanAfford(12),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',11) },
        },
        13: {
            title: "Y$%W#^QYRU",
            description: "四维时空获取乘1e100",
            cost: new Decimal(4),
            canAfford: originUpgradeCanAfford(13),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',12) },
        },
        14: {
            title: "J%%@$T#^YY%",
            description: "三维时空获取乘1e150",
            cost: new Decimal(9),
            canAfford: originUpgradeCanAfford(14),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',13) },
        },
        15: {
            title: "%@#%#Y%JYBEE",
            description: "一,和二维时空获取乘1e666",
            cost: new Decimal(100),
            canAfford: originUpgradeCanAfford(15),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',14) },
        },
        21: {
            title: "123456",
            description: "解锁1维原点",
            cost: new Decimal(500),
            canAfford: originUpgradeCanAfford(21),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',15) },
        },
        22: {
            title: "admin",
            description: "一,和二维时空获取乘1e2000",
            cost: new Decimal(501),
            canAfford: originUpgradeCanAfford(22),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',21) },
        },
        23: {
            title: "ccc",
            description: "解锁二维原点",
            cost: new Decimal(1000),
            canAfford: originUpgradeCanAfford(23),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',22) },
        },
        24: {
            title: "ccc^2",
            description: "解锁三维原点,origin获取乘10",
            cost: new Decimal(1001),
            canAfford: originUpgradeCanAfford(24),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',23) },
        },
        25: {
            title: "ccc^3",
            description: "解锁四维原点,origin获取乘11.4514",
            cost: new Decimal(10001),
            canAfford: originUpgradeCanAfford(25),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',24) },
        },
        31: {
            title: "ccc^10086",
            description: "解锁新层级",
            cost: new Decimal(200000),
            canAfford: originUpgradeCanAfford(31),
            pay: payOriginUpgrade,
            unlocked() { return hasUpgrade('o',25) },
        },
    },
    buyables: {
        11: {
            title: "一维原点",
            cost(x) {
                return getOriginBuyableCost(new Decimal(5).pow(Decimal.pow(2, x)))
            },
            effect(x) {
                return Decimal.pow(10, x.times(22))
            },
            display() {
                return "每级使四维时空获取速度乘1e22<br>当前等级：" +
                    formatWhole(getBuyableAmount(this.layer, this.id)) +
                    "<br>当前效果：x" + format(buyableEffect(this.layer, this.id)) +
                    "<br>下一级成本：" + format(tmp[this.layer].buyables[this.id].cost) + " origin"
            },
            unlocked() { return hasUpgrade("o", 21) },
            canAfford() { return player.o.points.gte(tmp.o.buyables[this.id].cost) },
            buy() {
                let cost = tmp.o.buyables[this.id].cost
                if (!hasMilestone("t", 4)) player.o.points = player.o.points.sub(cost)
                setBuyableAmount("o", this.id, getBuyableAmount("o", this.id).add(1))
            },
        },
        12: {
            title: "二维原点",
            cost(x) {
                return getOriginBuyableCost(new Decimal(5).times(Decimal.pow(2.6, x)))
            },
            effect(x) {
                return Decimal.pow(10, x.times(100))
            },
            display() {
                return "每级使四维时空获取速度乘1e100<br>当前等级：" +
                    formatWhole(getBuyableAmount(this.layer, this.id)) +
                    "<br>当前效果：x" + format(buyableEffect(this.layer, this.id)) +
                    "<br>下一级成本：" + format(tmp[this.layer].buyables[this.id].cost) + " origin"
            },
            unlocked() { return hasUpgrade("o", 22) },
            canAfford() { return player.o.points.gte(tmp.o.buyables[this.id].cost) },
            buy() {
                let cost = tmp.o.buyables[this.id].cost
                if (!hasMilestone("t", 4)) player.o.points = player.o.points.sub(cost)
                setBuyableAmount("o", this.id, getBuyableAmount("o", this.id).add(1))
            },
        },
        13: {
            title: "三维原点",
            cost(x) {
                return getOriginBuyableCost(new Decimal(5).times(Decimal.pow(3.01, x)))
            },
            effect(x) {
                return Decimal.pow(10, x.times(333))
            },
            display() {
                return "每级使四维时空获取速度乘1e333<br>当前等级：" +
                    formatWhole(getBuyableAmount(this.layer, this.id)) +
                    "<br>当前效果：x" + format(buyableEffect(this.layer, this.id)) +
                    "<br>下一级成本：" + format(tmp[this.layer].buyables[this.id].cost) + " origin"
            },
            unlocked() { return hasUpgrade("o", 24) },
            canAfford() { return player.o.points.gte(tmp.o.buyables[this.id].cost) },
            buy() {
                let cost = tmp.o.buyables[this.id].cost
                if (!hasMilestone("t", 4)) player.o.points = player.o.points.sub(cost)
                setBuyableAmount("o", this.id, getBuyableAmount("o", this.id).add(1))
            },
        },
        14: {
            title: "四维原点",
            cost(x) {
                return getOriginBuyableCost(new Decimal(5).times(Decimal.pow(3.7, x)))
            },
            effect(x) {
                return Decimal.pow(10, x.times(666))
            },
            display() {
                return "每级使四维时空获取速度乘1e666<br>当前等级：" +
                    formatWhole(getBuyableAmount(this.layer, this.id)) +
                    "<br>当前效果：x" + format(buyableEffect(this.layer, this.id)) +
                    "<br>下一级成本：" + format(tmp[this.layer].buyables[this.id].cost) + " origin"
            },
            unlocked() { return hasUpgrade("o", 25) },
            canAfford() { return player.o.points.gte(tmp.o.buyables[this.id].cost) },
            buy() {
                let cost = tmp.o.buyables[this.id].cost
                if (!hasMilestone("t", 4)) player.o.points = player.o.points.sub(cost)
                setBuyableAmount("o", this.id, getBuyableAmount("o", this.id).add(1))
            },
        },
    },
})
addLayer("t", {
    name: 'timewell', // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: 'T', // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 6, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    row: 3, // Row the layer is in on the tree (0 is the first row)
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
        sapphires: new Decimal(0),
        rubies: new Decimal(0),
        emeralds: new Decimal(0),
        radiantGems: new Decimal(0),
        darkGems: new Decimal(0),
    }},
    color: "#1e00ff",
    resource: "timewells", // Name of prestige currency
    baseResource: "origin", // Name of resource prestige is based on
     baseAmount() {return player.o.points}, // Get the current amount of baseResource
    type: "custom", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1) // Initialize gain multiplier
        if (hasUpgrade("t", 11)) mult = mult.times(3)
        if (hasUpgrade("t", 12)) mult = mult.times(4)
        if (hasUpgrade("t", 13)) mult = mult.times(4)
        if (hasUpgrade("t", 14)) mult = mult.times(5)
        if (hasUpgrade("t", 15)) mult = mult.times(6)
        if (hasUpgrade("t", 21)) mult = mult.times(6)
        if (hasUpgrade("t", 22)) mult = mult.times(7)
        if (hasUpgrade("t", 23)) mult = mult.times(8.57)
        if (hasUpgrade("t", 24)) mult = mult.times(9)
        if (hasUpgrade("t", 25)) mult = mult.times(9.99)
        if (hasUpgrade("t", 31)) mult = mult.times(11.1111)
        if (hasUpgrade("t", 32)) mult = mult.times(10.9474)
        if (hasUpgrade("t", 33)) mult = mult.times(9.1415926)
        if (hasUpgrade("t", 34)) mult = mult.times(7.777777)
        return mult
    },
     requires: new Decimal("100000"),
     getResetGain() {
        let baseAmount = player.o.points
        if (baseAmount.lt(this.requires)) return new Decimal(0)
        let totalTimewell = baseAmount.log(10).sub(5).div(10).floor().add(1)

        return totalTimewell.times(tmp.t.gainMult)
    },
    getNextAt() {
        let totalTimewell = this.getResetGain().div(tmp.t.gainMult)
        return Decimal.pow(10, new Decimal(5).add(totalTimewell.times(10)))
    },
    canReset() {
        return player.o.points.gte(this.requires)
    },
    prestigeButtonText() {
        return "重置获得 +" + formatWhole(tmp[this.layer].resetGain) + " timewells<br>需要 " +
            format(tmp[this.layer].nextAt) + " origin"
    },
    layerShown() {
        return player.o.points.gte(this.requires) || player[this.layer].unlocked
    },
    doReset(resettingLayer) {
        if (resettingLayer === this.layer) {
            for (let layer in layers) {
                if (layer === this.layer) continue
                layerDataReset(layer)
                player[layer].unlocked = false
            }
            needCanvasUpdate = true
        } else if (layers[resettingLayer].row > this.row) {
            layerDataReset(this.layer, ["points"])
        }
    },
    update(diff) {
        if (hasMilestone("t", 0)) {
            if (!player.m.unlocked || !player.u.unlocked || !player.c.unlocked) needCanvasUpdate = true
            player.m.unlocked = true
            player.u.unlocked = true
            player.c.unlocked = true
        }
        if (hasMilestone("t", 1)) {
            if (!player.i.unlocked) needCanvasUpdate = true
            player.i.unlocked = true
        }
        if (hasMilestone("t", 7)) {
            if (!player.o.unlocked) needCanvasUpdate = true
            player.o.unlocked = true
        }
        // Integrate the nested gem production rates over diff, including long offline ticks.
        if (hasUpgrade("t", 25)) {
            let elapsed = new Decimal(diff)
            let gemGainMultiplier = new Decimal(1)
            if (hasUpgrade("t", 31)) gemGainMultiplier = gemGainMultiplier.times("1e9")
            if (hasUpgrade("t", 32)) gemGainMultiplier = gemGainMultiplier.times("5e8")
            if (hasUpgrade("t", 33)) gemGainMultiplier = gemGainMultiplier.times("2.5e8")
            if (hasUpgrade("t", 34)) gemGainMultiplier = gemGainMultiplier.times("1.25e8")
            if (hasUpgrade("ion", 12)) gemGainMultiplier = gemGainMultiplier.times("1.1e9")
            if (hasUpgrade("ion", 13)) gemGainMultiplier = gemGainMultiplier.times("5.5e9")
            if (hasUpgrade("ion", 14)) gemGainMultiplier = gemGainMultiplier.times("1e10")
            if (hasUpgrade("ion", 15)) gemGainMultiplier = gemGainMultiplier.times("1.15e10")
            if (hasUpgrade("ion", 21)) gemGainMultiplier = gemGainMultiplier.times("2e11")
            if (hasUpgrade("ion", 25)) gemGainMultiplier = gemGainMultiplier.times("2e33")
            if (hasUpgrade("ion", 31)) gemGainMultiplier = gemGainMultiplier.times("2e54")
            if (hasUpgrade("ion", 32)) gemGainMultiplier = gemGainMultiplier.times("2e250")
            if (hasUpgrade("ion", 14)) gemGainMultiplier = gemGainMultiplier.times(player.ion.stages.times("1e7"))
            gemGainMultiplier = gemGainMultiplier.times(getStarGemGainMultiplier())
            let darkGemGainMultiplier = gemGainMultiplier
            if (hasUpgrade("ion", 11)) darkGemGainMultiplier = darkGemGainMultiplier.times("7.5e8")
            if (hasUpgrade("ion", 22)) darkGemGainMultiplier = darkGemGainMultiplier.times("6e11")
            if (hasUpgrade("ion", 23)) darkGemGainMultiplier = darkGemGainMultiplier.times("6e15")
            if (hasUpgrade("ion", 24)) darkGemGainMultiplier = darkGemGainMultiplier.times("6e20")
            let darkGemPolynomial = [player.t.darkGems, darkGemGainMultiplier]
            let radiantGemGainMultiplier = new Decimal(gemGainMultiplier)
            if (hasUpgrade("ion", 22)) radiantGemGainMultiplier = radiantGemGainMultiplier.times("5e11")
            if (hasUpgrade("ion", 23)) radiantGemGainMultiplier = radiantGemGainMultiplier.times("5e15")
            if (hasUpgrade("ion", 24)) radiantGemGainMultiplier = radiantGemGainMultiplier.times("5e20")
            let radiantGemPolynomialRate = [radiantGemGainMultiplier]
            let radiantGemRate = multiplyDecimalPolynomials(darkGemPolynomial, radiantGemPolynomialRate)
            let radiantGemPolynomial = integrateDecimalPolynomial(player.t.radiantGems, radiantGemRate)
            let emeraldRate = multiplyDecimalPolynomials(radiantGemPolynomial, darkGemPolynomial)
            let emeraldGemGainMultiplier = new Decimal(gemGainMultiplier)
            if (hasUpgrade("ion", 22)) emeraldGemGainMultiplier = emeraldGemGainMultiplier.times("3e11")
            if (hasUpgrade("ion", 23)) emeraldGemGainMultiplier = emeraldGemGainMultiplier.times("3e15")
            if (hasUpgrade("ion", 24)) emeraldGemGainMultiplier = emeraldGemGainMultiplier.times("3e20")
            emeraldRate = multiplyDecimalPolynomials(emeraldRate, [emeraldGemGainMultiplier])
            let emeraldPolynomial = integrateDecimalPolynomial(player.t.emeralds, emeraldRate)
            let rubyRate = multiplyDecimalPolynomials(emeraldPolynomial, darkGemPolynomial)
            let rubyGemGainMultiplier = new Decimal(gemGainMultiplier)
            if (hasUpgrade("ion", 22)) rubyGemGainMultiplier = rubyGemGainMultiplier.times("2e11")
            if (hasUpgrade("ion", 23)) rubyGemGainMultiplier = rubyGemGainMultiplier.times("2e15")
            if (hasUpgrade("ion", 24)) rubyGemGainMultiplier = rubyGemGainMultiplier.times("2e20")
            rubyRate = multiplyDecimalPolynomials(rubyRate, [rubyGemGainMultiplier])
            let rubyPolynomial = integrateDecimalPolynomial(player.t.rubies, rubyRate)
            let sapphireRate = multiplyDecimalPolynomials(rubyPolynomial, darkGemPolynomial)
            let sapphireGemGainMultiplier = new Decimal(gemGainMultiplier)
            if (hasUpgrade("ion", 22)) sapphireGemGainMultiplier = sapphireGemGainMultiplier.times("4e11")
            if (hasUpgrade("ion", 23)) sapphireGemGainMultiplier = sapphireGemGainMultiplier.times("4e15")
            if (hasUpgrade("ion", 24)) sapphireGemGainMultiplier = sapphireGemGainMultiplier.times("4e20")
            sapphireRate = multiplyDecimalPolynomials(sapphireRate, [sapphireGemGainMultiplier])
            let sapphirePolynomial = integrateDecimalPolynomial(player.t.sapphires, sapphireRate)

            player.t.darkGems = player.t.darkGems.add(elapsed.times(darkGemGainMultiplier))
            player.t.radiantGems = evaluateDecimalPolynomial(radiantGemPolynomial, elapsed)
            player.t.emeralds = evaluateDecimalPolynomial(emeraldPolynomial, elapsed)
            player.t.rubies = evaluateDecimalPolynomial(rubyPolynomial, elapsed)
            player.t.sapphires = evaluateDecimalPolynomial(sapphirePolynomial, elapsed)
        } else if (hasUpgrade("t", 21)) {
            let elapsed = new Decimal(diff)
            let scaledElapsed = elapsed.times(getStarGemGainMultiplier())
            if (hasUpgrade("t", 22)) {
                let startingRubies = player.t.rubies
                let elapsedSquared = scaledElapsed.pow(2)
                let sapphireGain
                let rubyGain
                if (hasUpgrade("t", 23)) {
                    let startingEmeralds = player.t.emeralds
                    let emeraldGain
                    if (hasUpgrade("t", 24)) {
                        let startingRadiantGems = player.t.radiantGems
                        let elapsedCubed = elapsedSquared.times(scaledElapsed)
                        let elapsedFourth = elapsedCubed.times(scaledElapsed)
                        emeraldGain = startingRadiantGems.times(scaledElapsed).add(elapsedSquared.div(2))
                        rubyGain = startingEmeralds.times(scaledElapsed)
                            .add(startingRadiantGems.times(elapsedSquared).div(2))
                            .add(elapsedCubed.div(6))
                        sapphireGain = startingRubies.times(scaledElapsed)
                            .add(startingEmeralds.times(elapsedSquared).div(2))
                            .add(startingRadiantGems.times(elapsedCubed).div(6))
                            .add(elapsedFourth.div(24))
                        player.t.radiantGems = startingRadiantGems.add(scaledElapsed)
                    } else {
                        rubyGain = startingEmeralds.times(scaledElapsed).add(elapsedSquared.div(2))
                        sapphireGain = startingRubies.times(scaledElapsed)
                            .add(startingEmeralds.times(elapsedSquared).div(2))
                            .add(scaledElapsed.pow(3).div(6))
                        emeraldGain = scaledElapsed
                    }
                    player.t.emeralds = startingEmeralds.add(emeraldGain)
                } else {
                    rubyGain = scaledElapsed
                    sapphireGain = startingRubies.times(scaledElapsed).add(elapsedSquared.div(2))
                }
                player.t.sapphires = player.t.sapphires.add(sapphireGain)
                player.t.rubies = startingRubies.add(rubyGain)
            } else {
                player.t.sapphires = player.t.sapphires.add(scaledElapsed)
            }
        }
    },
    clickables: {
        11: {
            title: "强化升级",
            display() {
                if (!hasUpgrade("t", 11)) {
                    return "强化升级：黄瓜层级，升级双倍黄瓜" +
                        "<br>原效果：点数获取翻倍" +
                        "<br>增加效果：时空粒子获取乘1e1000000，1~3维时空获取乘1e88888，4维时空获取乘1e30000，timewell获取乘3" +
                        "<br>成本：15 timewell"
                }
                if (!hasUpgrade("t", 12)) {
                    return "强化升级：黄瓜层级，升级黄瓜乱世" +
                        "<br>原效果：根据黄瓜数量提升点数获取" +
                        "<br>增加效果：时空粒子获取乘(1~4维时空维度数量之积^2.2)，timewell获取乘4" +
                        "<br>成本：40 timewell"
                }
                if (!hasUpgrade("t", 13)) {
                    return "强化升级：黄瓜层级，升级Cucumber!!!" +
                        "<br>原效果：根据点数数量提升黄瓜获取" +
                        "<br>增加效果：时空粒子指数变为2000，o层级购买项成本除以1000000（原成本增长公式不变），timewell获取乘4" +
                        "<br>成本：170 timewell"
                }
                if (!hasUpgrade("t", 14)) {
                    return "强化升级：黄瓜层级，升级黄瓜殿堂" +
                        "<br>原效果：点数获取翻5倍，解锁一个可购买项" +
                        "<br>增加效果：1~3维时空获取乘1e150000，4维时空获取乘1e99999，timewell获取乘5" +
                        "<br>成本：1000 timewell"
                }
                if (!hasUpgrade("t", 15)) {
                    return "强化升级：黄瓜层级，升级黄瓜银行" +
                        "<br>原效果：点数获取翻6倍" +
                        "<br>增加效果：时空粒子指数变为2900，o层级购买项成本除以1e20（原成本增长公式不变），timewell获取乘6" +
                        "<br>成本：5000 timewell"
                }
                if (!hasUpgrade("t", 21)) {
                    return "强化升级：黄瓜层级，升级黄瓜GO!" +
                        "<br>原效果：解锁新层级" +
                        "<br>增加效果：解锁蓝宝石，每秒获得1蓝宝石，四维时空获取乘(1e10^蓝宝石数量)，timewell获取乘6" +
                        "<br>成本：55555 timewell"
                }
                if (!hasUpgrade("t", 22)) {
                    return "强化升级：黄瓜层级，升级黄瓜之仙" +
                        "<br>原效果：解锁一个可购买项" +
                        "<br>增加效果：解锁红宝石，每秒获得1红宝石，蓝宝石获取乘红宝石数量，timewell获取乘7" +
                        "<br>成本：200000 timewell"
                }
                if (!hasUpgrade("t", 23)) {
                    return "强化升级：黄瓜层级，升级cucumber god" +
                        "<br>原效果：再解锁一个可购买项" +
                        "<br>增加效果：解锁绿宝石，每秒获得1绿宝石，红宝石获取乘绿宝石数量，timewell获取乘8.57" +
                        "<br>成本：1200000 timewell"
                }
                if (!hasUpgrade("t", 24)) {
                    return "强化升级：黄瓜层级，升级cucumber king" +
                        "<br>原效果：最后解锁一个可购买项" +
                        "<br>增加效果：解锁璀璨宝石，每秒获得1璀璨宝石，绿宝石获取乘璀璨宝石数量，timewell获取乘9" +
                        "<br>成本：15000000 timewell"
                }
                if (!hasUpgrade("t", 25)) {
                    return "强化升级：黄瓜层级，升级cucumber emperor" +
                        "<br>原效果：解锁新层级" +
                        "<br>增加效果：c、m、u、i、o层级重置不再重置任何东西，解锁黑暗宝石，每秒获得1黑暗宝石，蓝、红、绿、璀璨宝石获取乘黑暗宝石数量，timewell获取乘9.99" +
                        "<br>成本：100000000 timewell"
                }
                if (!hasUpgrade("t", 31)) {
                    return "强化升级：黄瓜层级，升级dark cucumber" +
                        "<br>原效果：黄瓜点数获取乘1e10" +
                        "<br>增加效果：时空粒子指数变为5000，所有宝石获取乘1e9，timewell获取乘11.1111" +
                        "<br>成本：2e9 timewell"
                }
                if (!hasUpgrade("t", 32)) {
                    return "强化升级：黄瓜层级，升级infinite cucumber" +
                        "<br>原效果：黄瓜点数获取乘2e11" +
                        "<br>增加效果：时空粒子指数变为12500，所有宝石获取乘5e8，timewell获取乘10.9474" +
                        "<br>成本：3e10 timewell"
                }
                if (!hasUpgrade("t", 33)) {
                    return "强化升级：黄瓜层级，升级infinite cucumber^2" +
                        "<br>原效果：点数获取乘3e12，解锁黄瓜可购买项5" +
                        "<br>增加效果：时空粒子指数变为50000，所有宝石获取乘2.5e8，timewell获取乘9.1415926" +
                        "<br>成本：1e12 timewell"
                }
                if (!hasUpgrade("t", 34)) {
                    return "强化升级：黄瓜层级，升级infinite cucumber^3" +
                        "<br>原效果：点数获取乘4e13，解锁黄瓜可购买项6" +
                        "<br>增加效果：时空粒子指数变为250000，所有宝石获取乘1.25e8，timewell获取乘7.777777" +
                        "<br>成本：2e13 timewell"
                }
                if (!hasUpgrade("t", 35)) {
                    return "强化升级：黄瓜层级，升级infinite cucumber^10086" +
                        "<br>原效果：点数获取乘5e14" +
                        "<br>增加效果：解锁离子层级，每秒获得1离子" +
                        "<br>成本：1.79e290 origin"
                }
                return "暂无可强化升级"
            },
            unlocked() { return hasMilestone("t", 7) },
            canClick() {
                if (!hasUpgrade("t", 11)) return player.t.points.gte(15)
                if (!hasUpgrade("t", 12)) return player.t.points.gte(40)
                if (!hasUpgrade("t", 13)) return player.t.points.gte(170)
                if (!hasUpgrade("t", 14)) return player.t.points.gte(1000)
                if (!hasUpgrade("t", 15)) return player.t.points.gte(5000)
                if (!hasUpgrade("t", 21)) return player.t.points.gte(55555)
                if (!hasUpgrade("t", 22)) return player.t.points.gte(200000)
                if (!hasUpgrade("t", 23)) return player.t.points.gte(1200000)
                if (!hasUpgrade("t", 24)) return player.t.points.gte(15000000)
                if (!hasUpgrade("t", 25)) return player.t.points.gte(100000000)
                if (!hasUpgrade("t", 31)) return player.t.points.gte(2000000000)
                if (!hasUpgrade("t", 32)) return player.t.points.gte(30000000000)
                if (!hasUpgrade("t", 33)) return player.t.points.gte("1e12")
                if (!hasUpgrade("t", 34)) return player.t.points.gte("2e13")
                if (!hasUpgrade("t", 35)) return player.o.points.gte("1.79e290")
                return false
            },
            onClick() {
                if (!hasUpgrade("t", 11)) {
                    if (player.t.points.lt(15)) return
                    player.t.points = player.t.points.sub(15)
                    player.t.upgrades.push(11)
                    return
                }
                if (!hasUpgrade("t", 12)) {
                    if (player.t.points.lt(40)) return
                    player.t.points = player.t.points.sub(40)
                    player.t.upgrades.push(12)
                    return
                }
                if (!hasUpgrade("t", 13)) {
                    if (player.t.points.lt(170)) return
                    player.t.points = player.t.points.sub(170)
                    player.t.upgrades.push(13)
                    return
                }
                if (!hasUpgrade("t", 14)) {
                    if (player.t.points.lt(1000)) return
                    player.t.points = player.t.points.sub(1000)
                    player.t.upgrades.push(14)
                    return
                }
                if (!hasUpgrade("t", 15)) {
                    if (player.t.points.lt(5000)) return
                    player.t.points = player.t.points.sub(5000)
                    player.t.upgrades.push(15)
                    return
                }
                if (!hasUpgrade("t", 21)) {
                    if (player.t.points.lt(55555)) return
                    player.t.points = player.t.points.sub(55555)
                    player.t.upgrades.push(21)
                    return
                }
                if (!hasUpgrade("t", 22)) {
                    if (player.t.points.lt(200000)) return
                    player.t.points = player.t.points.sub(200000)
                    player.t.upgrades.push(22)
                    return
                }
                if (!hasUpgrade("t", 23)) {
                    if (player.t.points.lt(1200000)) return
                    player.t.points = player.t.points.sub(1200000)
                    player.t.upgrades.push(23)
                    return
                }
                if (!hasUpgrade("t", 24)) {
                    if (player.t.points.lt(15000000)) return
                    player.t.points = player.t.points.sub(15000000)
                    player.t.upgrades.push(24)
                    return
                }
                if (!hasUpgrade("t", 25)) {
                    if (player.t.points.lt(100000000)) return
                    player.t.points = player.t.points.sub(100000000)
                    player.t.upgrades.push(25)
                    return
                }
                if (!hasUpgrade("t", 31)) {
                    if (player.t.points.lt(2000000000)) return
                    player.t.points = player.t.points.sub(2000000000)
                    player.t.upgrades.push(31)
                    return
                }
                if (!hasUpgrade("t", 32)) {
                    if (player.t.points.lt(30000000000)) return
                    player.t.points = player.t.points.sub(30000000000)
                    player.t.upgrades.push(32)
                    return
                }
                if (!hasUpgrade("t", 33)) {
                    if (player.t.points.lt("1e12")) return
                    player.t.points = player.t.points.sub("1e12")
                    player.t.upgrades.push(33)
                    return
                }
                if (!hasUpgrade("t", 34)) {
                    if (player.t.points.lt("2e13")) return
                    player.t.points = player.t.points.sub("2e13")
                    player.t.upgrades.push(34)
                    return
                }
                if (!hasUpgrade("t", 35)) {
                    let cost = new Decimal("1.79e290")
                    if (player.o.points.lt(cost)) return
                    player.o.points = player.o.points.sub(cost)
                    player.t.upgrades.push(35)
                    player.ion.unlocked = true
                    needCanvasUpdate = true
                    return
                }
            },
            style() {
                return {
                    background: "linear-gradient(90deg, #ff0000, #00ff00)",
                    color: "#ffffff",
                    width: "300px",
                    height: "300px",
                    minHeight: "300px",
                    boxSizing: "border-box",
                    padding: "14px",
                    fontSize: "13px",
                    lineHeight: "1.5",
                    whiteSpace: "normal",
                    overflowWrap: "anywhere",
                }
            },
        },
    },
    midsection: [
        ["display-text", function() {
            let effects = []
            if (hasUpgrade("t", 11)) {
                effects.push("黄瓜层级升级11（双倍黄瓜）：时空粒子获取乘1e1000000，1~3维时空获取乘1e88888，4维时空获取乘1e30000，timewell获取乘3")
            }
            if (hasUpgrade("t", 12)) {
                effects.push("黄瓜层级升级12（黄瓜乱世）：时空粒子获取乘(1~4维时空维度数量之积^2.2)，timewell获取乘4")
            }
            if (hasUpgrade("t", 13)) {
                effects.push("黄瓜层级升级13（Cucumber!!!）：时空粒子指数变为2000，o层级购买项成本除以1000000（原成本增长公式不变），timewell获取乘4")
            }
            if (hasUpgrade("t", 14)) {
                effects.push("黄瓜层级升级14（黄瓜殿堂）：1~3维时空获取乘1e150000，4维时空获取乘1e99999，timewell获取乘5")
            }
            if (hasUpgrade("t", 15)) {
                effects.push("黄瓜层级升级15（黄瓜银行）：时空粒子指数变为2900，o层级购买项成本除以1e20（原成本增长公式不变），timewell获取乘6")
            }
            if (hasUpgrade("t", 21)) {
                effects.push("黄瓜层级升级21（黄瓜GO!）：解锁蓝宝石，每秒获得1蓝宝石，四维时空获取乘(1e10^蓝宝石数量)，timewell获取乘6")
            }
            if (hasUpgrade("t", 22)) {
                effects.push("黄瓜层级升级22（黄瓜之仙）：解锁红宝石，每秒获得1红宝石，蓝宝石获取乘红宝石数量，timewell获取乘7")
            }
            if (hasUpgrade("t", 23)) {
                effects.push("黄瓜层级升级23（cucumber god）：解锁绿宝石，每秒获得1绿宝石，红宝石获取乘绿宝石数量，timewell获取乘8.57")
            }
            if (hasUpgrade("t", 24)) {
                effects.push("黄瓜层级升级24（cucumber king）：解锁璀璨宝石，每秒获得1璀璨宝石，绿宝石获取乘璀璨宝石数量，timewell获取乘9")
            }
            if (hasUpgrade("t", 25)) {
                effects.push("黄瓜层级升级25（cucumber emperor）：c、m、u、i、o层级重置不再重置任何东西，解锁黑暗宝石，每秒获得1黑暗宝石，蓝、红、绿、璀璨宝石获取乘黑暗宝石数量，timewell获取乘9.99")
            }
            if (hasUpgrade("t", 31)) {
                effects.push("黄瓜层级升级31（dark cucumber）：时空粒子指数变为5000，所有宝石获取乘1e9，timewell获取乘11.1111")
            }
            if (hasUpgrade("t", 32)) {
                effects.push("黄瓜层级升级32（infinite cucumber）：时空粒子指数变为12500，所有宝石获取乘5e8，timewell获取乘10.9474")
            }
            if (hasUpgrade("t", 33)) {
                effects.push("黄瓜层级升级33（infinite cucumber^2）：时空粒子指数变为50000，所有宝石获取乘2.5e8，timewell获取乘9.1415926")
            }
            if (hasUpgrade("t", 34)) {
                effects.push("黄瓜层级升级34（infinite cucumber^3）：时空粒子指数变为250000，所有宝石获取乘1.25e8，timewell获取乘7.777777")
            }
            if (hasUpgrade("t", 35)) {
                effects.push("黄瓜层级升级35（infinity cucumber^10086）：解锁离子层级，每秒获得1离子")
            }
            return effects.length ? "已强化升级效果：<br>" + effects.join("<br>") : ""
        }],
        ["display-text", function() {
            if (!hasUpgrade("t", 21)) return ""
            return '<span style="background: linear-gradient(90deg, #00008b, #00ffff); background-clip: text; -webkit-background-clip: text; color: transparent; -webkit-text-fill-color: transparent;">蓝宝石：' +
                format(player.t.sapphires) +
                "</span>"
        }],
        ["display-text", function() {
            if (!hasUpgrade("t", 22)) return ""
            return '<span style="background: linear-gradient(90deg, #8b0000, #ffb6c1); background-clip: text; -webkit-background-clip: text; color: transparent; -webkit-text-fill-color: transparent;">红宝石：' +
                format(player.t.rubies) +
                "</span>"
        }],
        ["display-text", function() {
            if (!hasUpgrade("t", 23)) return ""
            return '<span style="background: linear-gradient(90deg, #006400, #90ee90); background-clip: text; -webkit-background-clip: text; color: transparent; -webkit-text-fill-color: transparent;">绿宝石：' +
                format(player.t.emeralds) +
                "</span>"
        }],
        ["display-text", function() {
            if (!hasUpgrade("t", 24)) return ""
            return '<span style="background: linear-gradient(90deg, red, orange, yellow, green, blue, indigo, violet); background-clip: text; -webkit-background-clip: text; color: transparent; -webkit-text-fill-color: transparent;">璀璨宝石：' +
                format(player.t.radiantGems) +
                "</span>"
        }],
        ["display-text", function() {
            if (!hasUpgrade("t", 25)) return ""
            return '<span style="background: linear-gradient(90deg, #808080, #ffffff); background-clip: text; -webkit-background-clip: text; color: transparent; -webkit-text-fill-color: transparent;">黑暗宝石：' +
                format(player.t.darkGems) +
                "</span>"
        }],
    ],
    milestones: {
        0: {
            requirementDescription: "获得 1 timewell",
            effectDescription: "每秒获得可重置黄瓜点数和 money 的 1e50%；黄瓜点数获取乘1e20，money获取乘1e18，宇宙获取乘1e10,自动解锁c,m和u层级",
            done() { return player.t.points.gte(1) }
        },
        1: {
            requirementDescription: "获得 2 timewell",
            effectDescription: "每秒获得可重置无限点数的 1000%,自动解锁i层级",
            done() { return player.t.points.gte(2) }
        },
        2: {
            requirementDescription: "获得 3 timewell",
            effectDescription: "每秒获得可重置无限点数的 100000%,自动购买i层级升级,1~3维时空获取乘1e2000,四维时空获取乘1e1999",
            done() { return player.t.points.gte(3) }
        },
        3: {
            requirementDescription: "获得 4 timewell",
            effectDescription: "每秒获得可重置无限点数的 1e8%,保留i层级里程碑0,1,3,4,5,1~3维时空获取乘1e3000,四维时空获取乘1e2999",
            done() { return player.t.points.gte(4) }
        },
        4: {
            requirementDescription: "获得 5 timewell",
            effectDescription: "每秒获得可重置无限点数的 1e10%,1~3维时空获取乘1e5000,四维时空获取乘1e4999,购买o层级购买项时不再消耗origin(origin数量仍需>=购买项成本)",
            done() { return player.t.points.gte(5) }
        },
        5: {
            requirementDescription: "获得 7 timewell",
            effectDescription: "1~3维时空获取乘1e10000,四维时空获取乘1e9999,自动购买o层级购买项",
            done() { return player.t.points.gte(7) }
        },
        6: {
            requirementDescription: "获得 10 timewell",
            effectDescription: "1~3维时空获取乘1e15000,四维时空获取乘1e14999,自动购买o层级升级,购买o层级升级不再消耗origin(origin数量仍需>=成本)",
            done() { return player.t.points.gte(10) }
        },
        7: {
            requirementDescription: "获得 15 timewell",
            effectDescription: "1~3维时空获取乘1e25000,四维时空获取乘1e24999,每秒钟获取可重置origin的%100,自动解锁o层级,解锁强化升级",
            done() { return player.t.points.gte(15) }
        },
    },
})

addLayer("ion", {
    name: "ion",
    symbol: "IO",
    position: 7,
    row: 3,
    color: "#ffff00",
    resource: "ion",
    type: "none",
    startData() {
        return {
            unlocked: false,
            points: new Decimal(0),
            stages: new Decimal(0),
            blocks: new Decimal(0),
            blockClicks: new Decimal(0),
            pureIons: new Decimal(0),
            pureIonsPerSecond: new Decimal(0),
            activeBlock: Math.floor(Math.random() * 9),
        }
    },
    layerShown() {
        return hasUpgrade("t", 35) || player.ion.unlocked
    },
    update(diff) {
        if (hasUpgrade("t", 35)) {
            let ionGainMultiplier = hasUpgrade("ion", 14) ? 12*4.5*4.5 : hasUpgrade("ion", 13) ? 12*4.5 : hasUpgrade("ion", 12) ? 12 : hasUpgrade("ion", 11) ? 3 : 1
            if (hasUpgrade("ion", 15)) ionGainMultiplier *= 6.6
            if (hasUpgrade("ion", 21)) ionGainMultiplier *= 8.8
            if (hasUpgrade("ion", 22)) ionGainMultiplier *= 8.8
            if (hasUpgrade("ion", 23)) ionGainMultiplier *= 12.8
            if (hasUpgrade("ion", 24)) ionGainMultiplier *= 12.5
            let elapsed = new Decimal(diff)
            if (hasUpgrade("ion", 24)) {
                let pureIonGainMultiplier = hasUpgrade("ion", 31) ? 55 : 1
                player.ion.pureIons = player.ion.pureIons.add(
                    elapsed.times(player.ion.pureIonsPerSecond).times(pureIonGainMultiplier)
                )
                ionGainMultiplier = new Decimal(ionGainMultiplier).times(player.ion.pureIons.times(100))
            }
            if (hasUpgrade("ion", 31)) {
                ionGainMultiplier = new Decimal(ionGainMultiplier).times(player.ion.pureIons.times(222))
            }
            let ionGain = elapsed.times(ionGainMultiplier)
            if (hasUpgrade("ion", 14)) {
                let stageGain = player.ion.points.times(elapsed)
                    .add(ionGain.times(elapsed).div(2))
                    .div(10000)
                if (hasUpgrade("ion", 15)) stageGain = stageGain.times(2.5)
                if (hasUpgrade("ion", 21)) stageGain = stageGain.times(5)
                if (hasUpgrade("ion", 22)) {
                    stageGain = stageGain.times(5).times(player.ion.blocks.times(10))
                }
                if (hasUpgrade("ion", 23)) stageGain = stageGain.times(7)
                if (hasUpgrade("ion", 24)) stageGain = stageGain.times(7.2)
                if (hasUpgrade("ion", 24)) stageGain = stageGain.times(player.ion.pureIons.times(100))
                if (hasUpgrade("ion", 31)) stageGain = stageGain.times(player.ion.pureIons.times(222))
                player.ion.stages = player.ion.stages.add(stageGain)
            }
            player.ion.points = player.ion.points.add(ionGain)
            player.ion.unlocked=true
        }
    },
    midsection: [
        ["display-text", function() {
            if (!hasUpgrade("ion", 14)) return ""
            return "离子阶段：" + format(player.ion.stages) +
                "<br>所有宝石获取倍率：x" + format(player.ion.stages.times("1e7"))
        }],
        ["display-text", function() {
            if (!hasUpgrade("ion", 22)) return ""
            return "离子方块获取方式：点击当前亮起的方块，" +
                (hasUpgrade("ion", 23) ? "获取数量随累计点击次数递增" : "每次获得1个离子方块") +
                "；获得后会随机点亮另一个方块。" +
                (hasUpgrade("ion", 24)
                    ? "<br>纯净离子获取方式：每次点击离子方块有10%概率使每秒获得纯净离子数+1"
                    : "") +
                "<br>离子方块：" + formatWhole(player.ion.blocks) +
                "<br>离子阶段获取倍率：x" + format(player.ion.blocks.times(10)) +
                (hasUpgrade("ion", 24)
                    ? "<br>纯净离子：" + format(player.ion.pureIons) +
                        "<br>每秒获得纯净离子：" + format(player.ion.pureIonsPerSecond.times(hasUpgrade("ion", 31) ? 55 : 1)) +
                        "<br>纯净离子获取倍率：x" + format(player.ion.pureIons.times(100))
                    : "") +
                (hasUpgrade("ion", 23)
                    ? "<br>离子方块点击次数：" + formatWhole(player.ion.blockClicks) +
                        "<br>下次点击离子方块获取倍率：x" + formatWhole(player.ion.blockClicks.add(1))
                    : "")
        }],
    ],
    clickables: {
        11: createIonBlockClickable(0),
        12: createIonBlockClickable(1),
        13: createIonBlockClickable(2),
        21: createIonBlockClickable(3),
        22: createIonBlockClickable(4),
        23: createIonBlockClickable(5),
        31: createIonBlockClickable(6),
        32: createIonBlockClickable(7),
        33: createIonBlockClickable(8),
    },
    upgrades:{
11: {
            title: "yeah!!!!!",
            description: "黑暗宝石获取乘7.5e8,离子获取乘3",
            cost: new Decimal(10),
            unlocked() { return true },
    },
12: {
            title: "wxlwdjeifdfreuye",
            description: "所有宝石获取乘1.11e9,离子获取乘4",
            cost: new Decimal(40),
            unlocked() { return hasUpgrade("ion",11) },
    },
13: {
            title: "啊啊啊啊啊啊啊",
            description: "所有宝石获取乘5.55e9,离子获取乘4.5",
            cost: new Decimal(150),
            unlocked() { return hasUpgrade("ion",12)  },
    },
14: {
            title: "1.234567",
            description: "所有宝石获取乘1e10,离子获取乘4.5,解锁离子阶段",
            cost: new Decimal(3333),
            unlocked() { return hasUpgrade("ion",13)  },
    },
15: {
            title: "lapapa",
            description: "所有宝石获取乘1.15e10,离子获取乘6.6,离子阶段获取乘2.5",
        cost: new Decimal(100),
        currencyLayer: "ion",
        currencyInternalName: "stages",
        currencyDisplayName: "离子阶段",
            unlocked() { return hasUpgrade("ion",14)  },
    },
21: {
            title: "lapapaietoreoer",
            description: "所有宝石获取乘2e11,离子获取乘8.8,离子阶段获取乘5",
        cost: new Decimal(3000),
        currencyLayer: "ion",
        currencyInternalName: "stages",
        currencyDisplayName: "离子阶段",
            unlocked() { return hasUpgrade("ion",15)  },
    },
22: {
            title: "n^^^^3",
            description: "红宝石获取乘2e11,绿宝石获取乘3e11,蓝宝石获取乘4e11,璀璨宝石获取乘5e11,黑暗宝石获取乘6e11,离子获取乘8.8,离子阶段获取乘5,解锁离子方块",
        cost: new Decimal(50000),
        currencyLayer: "ion",
        currencyInternalName: "stages",
        currencyDisplayName: "离子阶段",
            unlocked() { return hasUpgrade("ion",21)  },
    },
23: {
            title: "n^^^^6",
            description: "红宝石获取乘2e15,绿宝石获取乘3e15,蓝宝石获取乘4e15,璀璨宝石获取乘5e15,黑暗宝石获取乘6e15,离子获取乘12.8,离子阶段获取乘7,离子方块获取乘离子方块点击次数",
        cost: new Decimal("1e9"),
        currencyLayer: "ion",
        currencyInternalName: "stages",
        currencyDisplayName: "离子阶段",
            unlocked() { return hasUpgrade("ion",22)  },
    },
24: {
            title: "n^^^^99",
    description: "红宝石获取乘2e20,绿宝石获取乘3e20,蓝宝石获取乘4e20,璀璨宝石获取乘5e20,黑暗宝石获取乘6e20,离子获取乘12.5,离子阶段获取乘7.2,解锁纯净离子；纯净离子使离子方块、离子和离子阶段获取乘纯净离子数×100",
        cost: new Decimal("1e14"),
        currencyLayer: "ion",
        currencyInternalName: "stages",
        currencyDisplayName: "离子阶段",
            unlocked() { return hasUpgrade("ion",23)  },
    },
25: {
            title: "n^^^^999",
    description: "全体宝石获取乘2e33",
        cost: new Decimal("1000"),
        currencyLayer: "ion",
        currencyInternalName: "pureIons",
        currencyDisplayName: "纯净离子",
            unlocked() { return hasUpgrade("ion",24)  },
    },
31: {
            title: "n^^^^999",
    description: "全体宝石获取乘2e54,离子,离子方块,离子阶段乘(纯净离子数乘222),纯净离子获取乘55",
        cost: new Decimal("1000"),
        currencyLayer: "ion",
        currencyInternalName: "pureIons",
        currencyDisplayName: "纯净离子",
            unlocked() { return hasUpgrade("ion",25)  },
    },
32: {
            title: "important",
    description: "全体宝石获取乘2e250,解锁新层级",
        cost: new Decimal("100000"),
        currencyLayer: "ion",
        currencyInternalName: "pureIons",
        currencyDisplayName: "纯净离子",
            unlocked() { return hasUpgrade("ion",31)  },
        onPurchase() {
            player.star.unlocked = true
            needCanvasUpdate = true
        },
    },
    }
})

const starfieldBackground = "radial-gradient(circle at 12% 20%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 28% 72%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 47% 34%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 69% 18%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 83% 66%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 91% 40%, #ffffff 0 1px, transparent 2px), " +
    "linear-gradient(90deg, #06133d 0%, #78baff 50%, #06133d 100%)"

const starNodeBackground = "radial-gradient(circle at 8% 30%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 18% 68%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 24% 18%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 34% 48%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 42% 78%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 51% 25%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 62% 62%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 70% 16%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 79% 43%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 89% 72%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(circle at 94% 31%, #ffffff 0 1px, transparent 2px), " +
    "radial-gradient(ellipse at 42% 34%, #328ac1 0%, #17699f 54%, #0a4278 82%, #041e43 100%)"

addLayer("star", {
    name: "star",
    symbol: "ST",
    position: 8,
    row: 3,
    color: "#06133d",
    nodeStyle: {
        background: starNodeBackground,
        border: "2px solid rgba(2, 18, 42, 0.9)",
        borderRadius: "50%",
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.65), inset 0 0 10px rgba(0, 18, 40, 0.4)",
        color: "#061a38",
        textShadow: "0 1px 1px rgba(255, 255, 255, 0.25)",
    },
    style: {
        background: starfieldBackground,
        color: "#ffffff",
        padding: "18px",
        borderRadius: "10px",
    },
    resource: "star",
    type: "none",
    startData() {
        return {
            unlocked: false,
            points: new Decimal(0),
            starFragments: new Decimal(0),
            stargazing: false,
        }
    },
    layerShown() {
        return hasUpgrade("ion", 32) || player.star.unlocked
    },
    tabFormat: {
        "星之页面": {
            content: [
                ["display-text", function() {
                    return "Star：" + format(player.star.points) +
                        "<br>星之碎片：" + format(player.star.starFragments) +
                        "<br>退出观星后，star 每秒增加当前星之碎片数量"
                }],
                ["clickables", [1]],
                ["upgrades", [1]],
                ["upgrades", [2]],
            ],
        },
        "观星页面": {
            unlocked() {
                return player.star.stargazing
            },
            content: [
                ["display-text", function() {
                    return "观星中……<br>星之碎片：" + format(player.star.starFragments) +
                        "<br>观星期间 star 停止增长"
                }],
                ["clickables", [1]],
                ["upgrade", 21],
            ],
        },
    },
    clickables: {
        11: {
            title: "开始观星",
            display() {
                return "进入观星页面，观星时星之碎片每秒增加 1"
            },
            unlocked() {
                return !player.star.stargazing
            },
            canClick() {
                return !player.star.stargazing
            },
            onClick() {
                player.star.stargazing = true
                player.subtabs.star.mainTabs = "观星页面"
                updateTabFormats()
                needCanvasUpdate = true
            },
        },
        12: {
            title: "结束观星",
            display() {
                return "退出观星，停止获得星之碎片"
            },
            unlocked() {
                return player.star.stargazing
            },
            canClick() {
                return player.star.stargazing
            },
            onClick() {
                player.star.stargazing = false
                player.star.upgrades = player.star.upgrades.filter(id => Number(id) !== 21)
                player.subtabs.star.mainTabs = "星之页面"
                updateTabFormats()
                needCanvasUpdate = true
            },
        },
    },
    update(diff) {
        if (hasUpgrade("ion", 32) && !player.star.unlocked) {
            player.star.unlocked = true
            needCanvasUpdate = true
        }

        if (player.star.stargazing &&
            (player.tab !== this.layer || player.subtabs.star.mainTabs !== "观星页面")) {
            player.star.stargazing = false
            player.star.upgrades = player.star.upgrades.filter(id => Number(id) !== 21)
            player.subtabs.star.mainTabs = "星之页面"
            needCanvasUpdate = true
        }

        if (player.star.stargazing) {
            let fragmentGain = new Decimal(diff)
            if (hasUpgrade("star", 12)) fragmentGain = fragmentGain.times(3)
            if (hasUpgrade("star", 13)) fragmentGain = fragmentGain.times(3.14)
            if (hasUpgrade("star", 14)) fragmentGain = fragmentGain.times(3.16)
            if (hasUpgrade("star", 15)) fragmentGain = fragmentGain.times(3.5)
            if (hasUpgrade("star", 21)) fragmentGain = fragmentGain.times(2.5)
            player.star.starFragments = player.star.starFragments.add(fragmentGain)
        } else if (player.star.starFragments.gt(0)) {
            let starGain = player.star.starFragments.times(diff)
            if (hasUpgrade("star", 11)) starGain = starGain.times(2)
            if (hasUpgrade("star", 13)) starGain = starGain.times(2)
            if (hasUpgrade("star", 14)) starGain = starGain.times(3.2)
            if (hasUpgrade("star", 15)) starGain = starGain.times(3.2)
            addPoints(this.layer, starGain)
        }
    },
    upgrades:{
11: {
            title: "beautiful",
            description: "全体宝石获取乘(star乘星之碎片乘1e250),star获取乘2",
            cost: new Decimal(1000),
            unlocked() { return true },
            style() {
                return hasUpgrade("star", 11) ? { background: starfieldBackground } : {}
            },
    },
12: {
            title: "寻星之人!",
            description: "所有宝石获取乘1.11e333,星之碎片获取乘3",
            cost: new Decimal(3333),
            unlocked() { return hasUpgrade("star",11) },
            style() {
                return hasUpgrade("star", 12) ? { background: starfieldBackground } : {}
            },
    },
13: {
            title: "寻星之人!!",
            description: "所有宝石获取乘1.11e334,星之碎片获取乘3.14,star获取乘2",
            cost: new Decimal(10000),
            unlocked() { return hasUpgrade("star",12) },
            style() {
                return hasUpgrade("star", 13) ? { background: starfieldBackground } : {}
            },
    },
14: {
            title: "天文台",
            description: "所有宝石获取乘1.11e335,星之碎片获取乘3.16,star获取乘3.2",
            cost: new Decimal(100000),
            unlocked() { return hasUpgrade("star",13) },
            style() {
                return hasUpgrade("star", 14) ? { background: starfieldBackground } : {}
            },
    },
15: {
            title: "天文望远镜",
            description: "所有宝石获取乘1e404,星之碎片获取乘3.5,star获取乘3.2,在观星页面解锁观星升级(退出观星时观星升级失效)",
            cost: new Decimal(1000000),
            unlocked() { return hasUpgrade("star",14) },
            style() {
                return hasUpgrade("star", 15) ? { background: starfieldBackground } : {}
            },
    },
21: {
            title: "a beautiful star",
            description: "观星期间星之碎片获取乘2.5，退出观星后清除",
            cost: new Decimal(2500),
            currencyLayer: "star",
            currencyInternalName: "starFragments",
            currencyDisplayName: "星之碎片",
            unlocked() { return hasUpgrade("star", 15) && player.star.stargazing },
            style() {
                return hasUpgrade("star", 21) ? { background: starfieldBackground } : {}
            },
    },
22: {
            title: "...",
            description: "通关v0.021版本",
            cost: new Decimal(30000000),
            unlocked() { return hasUpgrade("star",15) },
            style() {
                return hasUpgrade("star", 22) ? { background: starfieldBackground } : {}
            },
    },

    }
})
